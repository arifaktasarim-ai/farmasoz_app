import { Module } from '@nestjs/common';

import { VerificationController } from './verification.controller';
import { VerificationService } from './verification.service';
import { TitleClassifierService } from './title-classifier/title-classifier.service';
import { LocalStorageService } from './storage/local-storage.service';
import { EmailService } from './email/email.service';
import { OcrModule } from './ocr/ocr.module';

@Module({
  imports: [OcrModule],
  controllers: [VerificationController],
  providers: [VerificationService, TitleClassifierService, LocalStorageService, EmailService],
  exports: [VerificationService],
})
export class VerificationModule {}
