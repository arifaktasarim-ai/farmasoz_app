export interface OcrExtractedFields {
  fullName: string | null;
  email: string | null;
  positionTitle: string | null;
  confidence: number;
  rawResult: unknown;
}

/// Farklı OCR sağlayıcılarının (Google Vision, self-hosted Tesseract, vb.)
/// ortak arayüzü. Sağlayıcı değiştirmek istendiğinde sadece bu interface'i
/// implemente eden yeni bir sınıf yazılır, servis katmanı hiç değişmez.
export interface OcrProvider {
  extractFields(filePath: string): Promise<OcrExtractedFields>;
}

export const OCR_PROVIDER = 'OCR_PROVIDER';
