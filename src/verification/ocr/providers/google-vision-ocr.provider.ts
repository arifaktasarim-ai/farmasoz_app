import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ImageAnnotatorClient } from '@google-cloud/vision';

import { OcrExtractedFields, OcrProvider } from '../ocr-provider.interface';

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

/// Gerçek OCR: Google Cloud Vision API'nin metin tanıma (text detection)
/// özelliğini kullanır. Kimlik bilgisi için GOOGLE_VISION_KEY_FILE env
/// değişkeni bir service-account JSON dosyasının yolunu göstermelidir.
///
/// NOT: Kartın düzeni firmadan firmaya değişeceği için burada "Ad Soyad" /
/// "Pozisyon" alanlarını satır bazlı, basit sezgisel kurallarla ayıklıyoruz.
/// Kartlarınızın gerçek formatını gördükçe bu ayrıştırma mantığını
/// (parseFields) iyileştirmeniz gerekecektir — bu normal bir Faz 2 sonrası
/// iyileştirmedir.
@Injectable()
export class GoogleVisionOcrProvider implements OcrProvider {
  private readonly logger = new Logger(GoogleVisionOcrProvider.name);
  private client: ImageAnnotatorClient;

  constructor(private readonly configService: ConfigService) {
    const keyFile = this.configService.get<string>('ocr.googleVisionKeyFile');
    this.client = new ImageAnnotatorClient(
      keyFile ? { keyFilename: keyFile } : undefined,
    );
  }

  async extractFields(filePath: string): Promise<OcrExtractedFields> {
    const [result] = await this.client.textDetection(filePath);
    const fullText = result.fullTextAnnotation?.text ?? '';
    const confidence =
      result.textAnnotations?.[0]?.confidence ??
      (fullText.length > 0 ? 0.75 : 0);

    return {
      ...this.parseFields(fullText),
      confidence,
      rawResult: result,
    };
  }

  private parseFields(fullText: string): {
    fullName: string | null;
    email: string | null;
    positionTitle: string | null;
  } {
    const lines = fullText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const emailMatch = fullText.match(EMAIL_REGEX);
    const email = emailMatch ? emailMatch[0] : null;

    let fullName: string | null = null;
    let positionTitle: string | null = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLocaleLowerCase('tr-TR');
      if (line.includes('ad soyad') || line === 'ad soyad:') {
        fullName = lines[i + 1] ?? null;
      }
      if (line.includes('pozisyon') || line.includes('unvan') || line.includes('görev')) {
        positionTitle = lines[i + 1] ?? null;
      }
    }

    // Etiket bulunamadıysa basit bir varsayım: ilk satır genelde isimdir.
    if (!fullName && lines.length > 0) {
      fullName = lines[0];
    }

    return { fullName, email, positionTitle };
  }
}
