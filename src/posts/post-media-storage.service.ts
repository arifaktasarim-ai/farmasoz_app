import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

/// Personel kartı gibi hassas belgelerin AKSİNE, gönderi medyası (post
/// fotoğrafları) zaten paylaşılmak amacıyla yüklendiği için public olarak
/// servis edilebilir. Dosyalar main.ts'te `/media` altında statik olarak
/// sunulur.
@Injectable()
export class PostMediaStorageService {
  private readonly baseDir: string;

  constructor(private readonly configService: ConfigService) {
    this.baseDir = path.resolve(
      this.configService.get<string>('upload.publicDir') ?? './public-uploads',
    );
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  async saveFile(tempFilePath: string, extension: string): Promise<string> {
    const key = `${uuidv4()}${extension}`;
    const destination = path.join(this.baseDir, key);
    await fs.promises.copyFile(tempFilePath, destination);
    await fs.promises.unlink(tempFilePath).catch(() => undefined);
    return `/media/${key}`;
  }
}
