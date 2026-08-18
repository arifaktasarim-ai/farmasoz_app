import { Injectable, Logger } from '@nestjs/common';
import { OcrExtractedFields, OcrProvider } from '../ocr-provider.interface';

/// Gerçek bir OCR servisine (Google Vision vb.) bağlanmadan geliştirme
/// yapabilmek için sahte ama tutarlı sonuç döner. .env'de OCR_PROVIDER=mock
/// olduğunda kullanılır. Production'a çıkmadan önce google-vision (ya da
/// başka gerçek bir sağlayıcı) ile değiştirilmelidir.
@Injectable()
export class MockOcrProvider implements OcrProvider {
  private readonly logger = new Logger(MockOcrProvider.name);

  async extractFields(filePath: string): Promise<OcrExtractedFields> {
    this.logger.warn(
      `MockOcrProvider kullanılıyor (${filePath}) — gerçek OCR sonucu DEĞİL. ` +
        `Production'da OCR_PROVIDER=google-vision (veya başka gerçek bir sağlayıcı) kullanın.`,
    );

    return {
      fullName: 'Test Kullanıcı',
      email: 'test.kullanici@ornekfirma.com.tr',
      positionTitle: 'Kalite Kontrol Uzmanı',
      confidence: 0.5,
      rawResult: { mock: true, note: 'Bu sonuç gerçek bir OCR taramasından gelmiyor.' },
    };
  }
}
