import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Response } from 'express';
import * as os from 'os';

import { VerificationService } from './verification.service';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { PeerResponseDto } from './dto/peer-response.dto';
import { ConfirmOcrDto } from './dto/confirm-ocr.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../common/decorators/current-user.decorator';

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB

const uploadOptions = {
  storage: diskStorage({ destination: os.tmpdir() }),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
    if (!IMAGE_MIME_TYPES.includes(file.mimetype)) {
      return cb(new BadRequestException('Sadece JPEG, PNG veya WEBP görsel yükleyebilirsiniz.'), false);
    }
    cb(null, true);
  },
};

@UseGuards(JwtAuthGuard)
@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post('upload-document')
  @UseInterceptors(FileInterceptor('document', uploadOptions))
  uploadDocument(
    @CurrentUser() user: CurrentUserPayload,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Personel kartı görseli bulunamadı.');
    return this.verificationService.uploadDocument(user.userId, file.path, file.originalname);
  }

  @Post('upload-selfie')
  @UseInterceptors(FileInterceptor('selfie', uploadOptions))
  uploadSelfie(
    @CurrentUser() user: CurrentUserPayload,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Doğrulama fotoğrafı bulunamadı.');
    return this.verificationService.uploadSelfie(user.userId, file.path, file.originalname);
  }

  @Get('ocr-result')
  getOcrResult(@CurrentUser() user: CurrentUserPayload) {
    return this.verificationService.getOcrResult(user.userId);
  }

  @Post('confirm-or-reupload')
  confirmOcrResult(@CurrentUser() user: CurrentUserPayload, @Body() _dto: ConfirmOcrDto) {
    return this.verificationService.confirmOcrResult(user.userId);
  }

  @Post('send-otp')
  async sendOtp(@CurrentUser() user: CurrentUserPayload) {
    await this.verificationService.sendOtp(user.userId);
    return { message: 'Doğrulama kodu gönderildi.' };
  }

  @Post('verify-otp')
  verifyOtp(@CurrentUser() user: CurrentUserPayload, @Body() dto: VerifyOtpDto) {
    return this.verificationService.verifyOtp(user.userId, dto.code);
  }

  @Get('status')
  getStatus(@CurrentUser() user: CurrentUserPayload) {
    return this.verificationService.getStatus(user.userId);
  }

  @Get('peer-requests')
  getPendingPeerRequests(@CurrentUser() user: CurrentUserPayload) {
    return this.verificationService.getPendingPeerRequests(user.userId);
  }

  @Post('peer-response/:verificationId')
  async respondToPeerRequest(
    @CurrentUser() user: CurrentUserPayload,
    @Param('verificationId') verificationId: string,
    @Body() dto: PeerResponseDto,
  ) {
    await this.verificationService.respondToPeerRequest(user.userId, verificationId, dto.response);
    return { message: 'Yanıtınız kaydedildi.' };
  }

  /// Personel kartı / selfie gibi hassas dosyalara SADECE bu endpoint
  /// üzerinden, yetki kontrolünden geçerek erişilebilir (madde 22-24).
  @Get('media/:storageKey')
  async getMedia(
    @CurrentUser() user: CurrentUserPayload,
    @Param('storageKey') storageKey: string,
    @Res() res: Response,
  ) {
    await this.verificationService.assertCanAccessMedia(user.userId, user.role, storageKey);
    const absolutePath = this.verificationService.getMediaAbsolutePath(storageKey);
    return res.sendFile(absolutePath);
  }
}
