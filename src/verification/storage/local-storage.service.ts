import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

/// Madde 23-24: "Personel kartı dosyaları public URL olarak yayınlanmamalıdır.
/// Dosyalar private storage içerisinde tutulmalıdır." Bu servis, dosyaları
/// Express'in static middleware'i ile hiç servis edilmeyen bir klasöre yazar;
/// dosyaya erişim SADECE VerificationController'daki yetki kontrollü
/// endpoint üzerinden mümkündür (bkz. verification.controller.ts).
///
/// NOT: Bu, gerçek bir object storage (S3/MinIO) DEĞİLDİR — MVP için basit
/// bir yerel disk implementasyonudur. Production'a çıkarken bu servisin
/// arkasını S3 uyumlu bir istemciyle değiştirmeniz önerilir (arayüz aynı
/// kalacak şekilde tasarlandı).
@Injectable()
export class LocalStorageService {
  private readonly baseDir: string;

  constructor(private readonly configService: ConfigService) {
    this.baseDir = path.resolve(this.configService.get<string>('upload.dir') ?? './uploads');
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  /// Dosyayı kalıcı konumuna taşır ve saklama anahtarını (storageKey) döner.
  /// storageKey, DB'de saklanır; gerçek dosya yolu asla client'a sızdırılmaz.
  async saveFile(tempFilePath: string, extension: string): Promise<string> {
    const key = `${uuidv4()}${extension}`;
    const destination = path.join(this.baseDir, key);
    await fs.promises.copyFile(tempFilePath, destination);
    await fs.promises.unlink(tempFilePath).catch(() => undefined);
    return key;
  }

  getAbsolutePath(storageKey: string): string {
    // Path traversal koruması: storageKey içinde ".." veya "/" olamaz.
    if (storageKey.includes('..') || storageKey.includes('/') || storageKey.includes('\\')) {
      throw new Error('Geçersiz dosya anahtarı.');
    }
    return path.join(this.baseDir, storageKey);
  }

  exists(storageKey: string): boolean {
    try {
      return fs.existsSync(this.getAbsolutePath(storageKey));
    } catch {
      return false;
    }
  }
}
