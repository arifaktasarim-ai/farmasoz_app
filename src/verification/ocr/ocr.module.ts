import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { OCR_PROVIDER } from './ocr-provider.interface';
import { MockOcrProvider } from './providers/mock-ocr.provider';
import { GoogleVisionOcrProvider } from './providers/google-vision-ocr.provider';

@Module({
  imports: [ConfigModule],
  providers: [
    MockOcrProvider,
    GoogleVisionOcrProvider,
    {
      provide: OCR_PROVIDER,
      useFactory: (
        configService: ConfigService,
        mock: MockOcrProvider,
        googleVision: GoogleVisionOcrProvider,
      ) => {
        const provider = configService.get<string>('ocr.provider');
        return provider === 'google-vision' ? googleVision : mock;
      },
      inject: [ConfigService, MockOcrProvider, GoogleVisionOcrProvider],
    },
  ],
  exports: [OCR_PROVIDER],
})
export class OcrModule {}
