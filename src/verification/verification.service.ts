import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as path from 'path';

import { PrismaService } from '../prisma/prisma.service';
import { TitleClassifierService } from './title-classifier/title-classifier.service';
import { OCR_PROVIDER } from './ocr/ocr-provider.interface';
import type { OcrProvider } from './ocr/ocr-provider.interface';
import { LocalStorageService } from './storage/local-storage.service';
import { EmailService } from './email/email.service';
import { maskEmail, pickRandom } from './peer/peer-selection.util';

const OTP_EXPIRY_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;

@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly titleClassifier: TitleClassifierService,
    @Inject(OCR_PROVIDER) private readonly ocrProvider: OcrProvider,
    private readonly storage: LocalStorageService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {}

  // ---------------- Personel kartı + OCR ----------------

  async uploadDocument(userId: string, tempFilePath: string, originalName: string) {
    const verification = await this.getOrCreateVerification(userId);

    const extension = path.extname(originalName) || '.jpg';
    const storageKey = await this.storage.saveFile(tempFilePath, extension);

    const ocrResult = await this.ocrProvider.extractFields(
      this.storage.getAbsolutePath(storageKey),
    );

    await this.prisma.verificationDocument.create({
      data: {
        verificationId: verification.id,
        storageKey,
        ocrRawResult: ocrResult.rawResult as any,
        ocrConfidence: ocrResult.confidence,
      },
    });

    const updated = await this.prisma.employeeVerification.update({
      where: { id: verification.id },
      data: {
        fullNameOcr: ocrResult.fullName,
        emailOcr: ocrResult.email,
        positionTitleOcr: ocrResult.positionTitle,
        verificationStage: 'ocr_done',
      },
    });

    return this.toStatusResponse(updated);
  }

  async uploadSelfie(userId: string, tempFilePath: string, originalName: string) {
    const verification = await this.requireVerification(userId);
    const extension = path.extname(originalName) || '.jpg';
    const storageKey = await this.storage.saveFile(tempFilePath, extension);

    const updated = await this.prisma.employeeVerification.update({
      where: { id: verification.id },
      data: { selfiePhotoKey: storageKey },
    });

    return this.toStatusResponse(updated);
  }

  async getOcrResult(userId: string) {
    const verification = await this.requireVerification(userId);
    return this.toStatusResponse(verification);
  }

  /// Kullanıcı OCR sonucunu onaylar (madde 2: bilgiler değiştirilemez).
  /// Onay sonrası ünvan sınıflandırması çalışır ve akış bir sonraki adıma geçer.
  async confirmOcrResult(userId: string) {
    const verification = await this.requireVerification(userId);

    if (!verification.positionTitleOcr) {
      throw new BadRequestException(
        'Personel kartındaki pozisyon bilgisi okunamadı. Lütfen kartın tamamı görünür ve net olacak şekilde yeniden yükleyin.',
      );
    }
    if (!verification.emailOcr) {
      throw new BadRequestException(
        'Personel kartındaki e-posta adresi okunamadı. Lütfen kartın tamamı görünür ve net olacak şekilde yeniden yükleyin.',
      );
    }

    const classification = await this.titleClassifier.classify(verification.positionTitleOcr);
    const company = await this.findOrCreateCompanyForEmail(verification.emailOcr);

    const updated = await this.prisma.employeeVerification.update({
      where: { id: verification.id },
      data: {
        positionClassification: classification,
        companyId: company.id,
        verificationStage:
          classification === 'allowed' ? 'title_checked' : 'admin_review',
        rejectionReason:
          classification === 'restricted'
            ? 'Bu pozisyon yönetici seviyesinde görünüyor, başvurunuz manuel incelemeye alındı.'
            : classification === 'needs_review'
              ? 'Pozisyonunuz manuel incelemeye gönderildi.'
              : null,
      },
    });

    return this.toStatusResponse(updated);
  }

  // ---------------- E-posta OTP ----------------

  async sendOtp(userId: string) {
    const verification = await this.requireVerification(userId);
    if (!verification.emailOcr) {
      throw new BadRequestException('Önce personel kartı doğrulaması tamamlanmalı.');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const otpCodeHash = await bcrypt.hash(code, 10);
    const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await this.prisma.employeeVerification.update({
      where: { id: verification.id },
      data: { otpCodeHash, otpExpiresAt, otpAttempts: 0 },
    });

    await this.emailService.sendOtpCode(verification.emailOcr, code);
  }

  async verifyOtp(userId: string, code: string) {
    const verification = await this.requireVerification(userId);

    if (!verification.otpCodeHash || !verification.otpExpiresAt) {
      throw new BadRequestException('Önce doğrulama kodu talep etmelisiniz.');
    }
    if (verification.otpAttempts >= OTP_MAX_ATTEMPTS) {
      throw new ForbiddenException(
        'Çok fazla hatalı deneme yapıldı. Lütfen yeni bir kod talep edin.',
      );
    }
    if (verification.otpExpiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Doğrulama kodunun süresi doldu. Lütfen yeni bir kod isteyin.');
    }

    const matches = await bcrypt.compare(code, verification.otpCodeHash);
    if (!matches) {
      await this.prisma.employeeVerification.update({
        where: { id: verification.id },
        data: { otpAttempts: { increment: 1 } },
      });
      throw new BadRequestException('Girdiğiniz kod hatalı.');
    }

    const nextStage =
      verification.verificationStage === 'title_checked' ? 'email_verified' : 'admin_review';

    const updated = await this.prisma.employeeVerification.update({
      where: { id: verification.id },
      data: {
        otpCodeHash: null,
        otpExpiresAt: null,
        otpAttempts: 0,
        verificationStage: nextStage,
      },
    });

    // E-posta doğrulandıktan sonra peer doğrulama sürecini tetikle (madde 7/10).
    if (nextStage === 'email_verified') {
      return this.advanceToPeerOrAdminReview(updated.id);
    }

    return this.toStatusResponse(updated);
  }

  // ---------------- Peer (çalışan) doğrulama ----------------

  /// Madde 7 & 10: yeterli doğrulanmış çalışan varsa peer doğrulamaya,
  /// yoksa doğrudan admin incelemesine düşer.
  private async advanceToPeerOrAdminReview(verificationId: string) {
    const verification = await this.prisma.employeeVerification.findUniqueOrThrow({
      where: { id: verificationId },
      include: { company: true },
    });

    const threshold = this.configService.get<number>('peerVerification.threshold') ?? 5;
    const verifiersCount = this.configService.get<number>('peerVerification.verifiersCount') ?? 5;

    const verifiedCompanyEmployeeCount = verification.companyId
      ? await this.prisma.user.count({
          where: {
            status: 'approved',
            verification: { companyId: verification.companyId },
          },
        })
      : 0;

    if (!verification.companyId || verifiedCompanyEmployeeCount < threshold) {
      const updated = await this.prisma.employeeVerification.update({
        where: { id: verificationId },
        data: { verificationStage: 'admin_review' },
      });
      return this.toStatusResponse(updated);
    }

    const candidates = await this.prisma.user.findMany({
      where: {
        status: 'approved',
        id: { not: verification.userId },
        verification: { companyId: verification.companyId },
      },
      select: { id: true },
    });

    const selected = pickRandom(
      candidates.map((c) => c.id),
      verifiersCount,
    );

    await this.prisma.$transaction([
      ...selected.map((verifierUserId) =>
        this.prisma.peerVerification.create({
          data: { verificationId, verifierUserId, response: 'pending' },
        }),
      ),
      ...selected.map((verifierUserId) =>
        this.prisma.notification.create({
          data: {
            userId: verifierUserId,
            type: 'peer_verification_request',
            payload: {
              verificationId,
              fullName: verification.fullNameOcr,
              positionTitle: verification.positionTitleOcr,
              maskedEmail: maskEmail(verification.emailOcr ?? ''),
              selfiePhotoUrl: verification.selfiePhotoKey
                ? `/verification/media/${verification.selfiePhotoKey}`
                : null,
            },
          },
        }),
      ),
      this.prisma.employeeVerification.update({
        where: { id: verificationId },
        data: { verificationStage: 'peer_pending' },
      }),
    ]);

    return this.getStatus(verification.userId);
  }

  async getPendingPeerRequests(userId: string) {
    const requests = await this.prisma.peerVerification.findMany({
      where: { verifierUserId: userId, response: 'pending' },
      include: { verification: true },
      orderBy: { createdAt: 'desc' },
    });

    return requests.map((r) => ({
      verificationId: r.verificationId,
      fullName: r.verification.fullNameOcr,
      positionTitle: r.verification.positionTitleOcr,
      maskedEmail: maskEmail(r.verification.emailOcr ?? ''),
      selfiePhotoUrl: r.verification.selfiePhotoKey
        ? `/verification/media/${r.verification.selfiePhotoKey}`
        : null,
    }));
  }

  /// Madde 8: doğrulama algoritması. Sadece 3+ EVET otomatik onaya yeter;
  /// diğer tüm kombinasyonlar (3+ HAYIR dahil) admin'e manuel inceleme
  /// için bırakılır — sistem tek başına reddetmez.
  async respondToPeerRequest(
    verifierUserId: string,
    verificationId: string,
    response: 'yes' | 'no' | 'dont_know',
  ) {
    const peerRecord = await this.prisma.peerVerification.findFirst({
      where: { verificationId, verifierUserId },
    });
    if (!peerRecord) {
      throw new NotFoundException('Bu doğrulama isteği bulunamadı.');
    }
    if (peerRecord.response !== 'pending') {
      throw new BadRequestException('Bu isteğe zaten yanıt verdiniz.');
    }

    await this.prisma.peerVerification.update({
      where: { id: peerRecord.id },
      data: { response, respondedAt: new Date() },
    });

    const allResponses = await this.prisma.peerVerification.findMany({
      where: { verificationId },
    });

    const allResponded = allResponses.every((r) => r.response !== 'pending');
    if (!allResponded) return;

    const yesCount = allResponses.filter((r) => r.response === 'yes').length;
    const verification = await this.prisma.employeeVerification.findUniqueOrThrow({
      where: { id: verificationId },
    });

    if (yesCount >= 3) {
      await this.prisma.$transaction([
        this.prisma.employeeVerification.update({
          where: { id: verificationId },
          data: { verificationStage: 'approved' },
        }),
        this.prisma.user.update({
          where: { id: verification.userId },
          data: { status: 'approved' },
        }),
        this.prisma.notification.create({
          data: {
            userId: verification.userId,
            type: 'verification_update',
            payload: { stage: 'approved' },
          },
        }),
      ]);
    } else {
      await this.prisma.$transaction([
        this.prisma.employeeVerification.update({
          where: { id: verificationId },
          data: { verificationStage: 'admin_review' },
        }),
        this.prisma.notification.create({
          data: {
            userId: verification.userId,
            type: 'verification_update',
            payload: { stage: 'admin_review' },
          },
        }),
      ]);
    }
  }

  // ---------------- Durum sorgulama ----------------

  async getStatus(userId: string) {
    const verification = await this.requireVerification(userId);
    return this.toStatusResponse(verification);
  }

  // ---------------- Medya erişimi (private storage) ----------------

  /// Madde 22: personel kartı/selfie sadece yetkili kişilere gösterilir.
  /// Yetkili = doğrulamanın sahibi, o doğrulama için atanmış bir peer
  /// doğrulayıcı, ya da admin.
  async assertCanAccessMedia(requesterUserId: string, requesterRole: string, storageKey: string) {
    if (requesterRole === 'admin') return;

    const verification = await this.prisma.employeeVerification.findFirst({
      where: { selfiePhotoKey: storageKey },
    });
    if (verification) {
      if (verification.userId === requesterUserId) return;
      const isPeer = await this.prisma.peerVerification.findFirst({
        where: { verificationId: verification.id, verifierUserId: requesterUserId },
      });
      if (isPeer) return;
    }

    const doc = await this.prisma.verificationDocument.findFirst({
      where: { storageKey },
      include: { verification: true },
    });
    if (doc && doc.verification.userId === requesterUserId) return;

    throw new ForbiddenException('Bu dosyaya erişim yetkiniz yok.');
  }

  getMediaAbsolutePath(storageKey: string) {
    return this.storage.getAbsolutePath(storageKey);
  }

  // ---------------- Yardımcılar ----------------

  private async getOrCreateVerification(userId: string) {
    const existing = await this.prisma.employeeVerification.findUnique({ where: { userId } });
    if (existing) return existing;
    return this.prisma.employeeVerification.create({ data: { userId } });
  }

  private async requireVerification(userId: string) {
    const verification = await this.prisma.employeeVerification.findUnique({
      where: { userId },
    });
    if (!verification) {
      throw new NotFoundException(
        'Doğrulama süreciniz henüz başlamadı. Önce personel kartınızı yükleyin.',
      );
    }
    return verification;
  }

  private async findOrCreateCompanyForEmail(email: string) {
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) {
      throw new BadRequestException('E-posta adresinden firma bilgisi çıkarılamadı.');
    }

    const existingDomain = await this.prisma.companyDomain.findFirst({
      where: { domain, isActive: true },
      include: { company: true },
    });
    if (existingDomain) return existingDomain.company;

    // Bilinmeyen domain: yeni bir firma kaydı otomatik oluşturulur.
    // Admin panelinden bu domain'ler gözden geçirilip düzenlenebilir (madde 5).
    return this.prisma.company.create({
      data: {
        name: domain,
        domains: { create: { domain, isActive: true } },
      },
    });
  }

  private toStatusResponse(verification: {
    id: string;
    verificationStage: string;
    rejectionReason: string | null;
    fullNameOcr: string | null;
    emailOcr: string | null;
    positionTitleOcr: string | null;
    selfiePhotoKey?: string | null;
  }) {
    return {
      id: verification.id,
      verificationStage: verification.verificationStage,
      rejectionReason: verification.rejectionReason,
      fullNameOcr: verification.fullNameOcr,
      emailOcr: verification.emailOcr,
      positionTitleOcr: verification.positionTitleOcr,
      selfiePhotoUrl: verification.selfiePhotoKey
        ? `/verification/media/${verification.selfiePhotoKey}`
        : null,
    };
  }
}
