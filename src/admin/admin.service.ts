import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard() {
    const [total, approved, pendingReview, rejected, adminReviewCount] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: 'approved' } }),
      this.prisma.user.count({ where: { status: 'pending_verification' } }),
      this.prisma.user.count({ where: { status: 'rejected' } }),
      this.prisma.employeeVerification.count({ where: { verificationStage: 'admin_review' } }),
    ]);

    return {
      totalUsers: total,
      approvedUsers: approved,
      pendingUsers: pendingReview,
      rejectedUsers: rejected,
      pendingManualReview: adminReviewCount,
    };
  }

  async getVerificationQueue(stage?: string) {
    return this.prisma.employeeVerification.findMany({
      where: stage ? { verificationStage: stage as any } : undefined,
      include: {
        user: { select: { id: true, email: true, status: true } },
        company: true,
        documents: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getVerificationDetail(id: string) {
    const verification = await this.prisma.employeeVerification.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, status: true } },
        company: true,
        documents: true,
        peerRequests: { include: { verifier: { select: { id: true, email: true } } } },
      },
    });
    if (!verification) throw new NotFoundException('Doğrulama kaydı bulunamadı.');
    return verification;
  }

  // ---------------- Ünvan listesi yönetimi (madde 3-6: genişletilebilir olmalı) ----------------

  async getJobTitles() {
    return this.prisma.jobTitle.findMany({ orderBy: { titleText: 'asc' } });
  }

  async createJobTitle(titleText: string, classification: 'allowed' | 'restricted', language = 'tr') {
    return this.prisma.jobTitle.create({
      data: { titleText, classification, language, isActive: true },
    });
  }

  async updateJobTitle(id: string, isActive: boolean) {
    return this.prisma.jobTitle.update({ where: { id }, data: { isActive } });
  }

  // ---------------- Firma / domain yönetimi (madde 5: domain listesi admin'den yönetilebilir) ----------------

  async getCompanies() {
    return this.prisma.company.findMany({
      include: { domains: true },
      orderBy: { name: 'asc' },
    });
  }

  async addCompanyDomain(companyId: string, domain: string) {
    return this.prisma.companyDomain.create({
      data: { companyId, domain: domain.toLowerCase(), isActive: true },
    });
  }

  // ---------------- Şikayet kuyruğu (madde 26) ----------------

  async getReports(status?: string) {
    return this.prisma.report.findMany({
      where: status ? { status } : undefined,
      include: { reporter: { select: { id: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async resolveReport(id: string, status: 'reviewed' | 'dismissed') {
    return this.prisma.report.update({ where: { id }, data: { status } });
  }

  async approve(adminUserId: string, verificationId: string) {
    const verification = await this.prisma.employeeVerification.findUniqueOrThrow({
      where: { id: verificationId },
    });

    await this.prisma.$transaction([
      this.prisma.employeeVerification.update({
        where: { id: verificationId },
        data: { verificationStage: 'approved', rejectionReason: null },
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
      this.logAction(adminUserId, 'approve_verification', verificationId),
    ]);
  }

  async reject(adminUserId: string, verificationId: string, reason?: string) {
    const verification = await this.prisma.employeeVerification.findUniqueOrThrow({
      where: { id: verificationId },
    });

    await this.prisma.$transaction([
      this.prisma.employeeVerification.update({
        where: { id: verificationId },
        data: {
          verificationStage: 'rejected',
          rejectionReason: reason ?? 'Başvurunuz uygun bulunmadı.',
        },
      }),
      this.prisma.user.update({
        where: { id: verification.userId },
        data: { status: 'rejected' },
      }),
      this.prisma.notification.create({
        data: {
          userId: verification.userId,
          type: 'verification_update',
          payload: { stage: 'rejected' },
        },
      }),
      this.logAction(adminUserId, 'reject_verification', verificationId, { reason }),
    ]);
  }

  async requestInfo(adminUserId: string, verificationId: string, message: string) {
    await this.prisma.$transaction([
      this.logAction(adminUserId, 'request_info', verificationId, { message }),
      this.prisma.notification.create({
        data: {
          userId: (
            await this.prisma.employeeVerification.findUniqueOrThrow({
              where: { id: verificationId },
              select: { userId: true },
            })
          ).userId,
          type: 'system',
          payload: { message },
        },
      }),
    ]);
  }

  private logAction(
    adminUserId: string,
    action: string,
    targetId: string,
    metadata?: Record<string, unknown>,
  ) {
    return this.prisma.auditLog.create({
      data: {
        adminUserId,
        action,
        targetType: 'employee_verification',
        targetId,
        metadata: metadata as any,
      },
    });
  }
}
