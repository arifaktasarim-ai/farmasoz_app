import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();

  const configService = app.get(ConfigService);

  // Gönderi medyası (post fotoğrafları) — personel kartının aksine bunlar
  // paylaşılmak için yüklendiğinden public olarak /media altında servis edilir.
  const publicUploadDir = path.resolve(
    configService.get<string>('upload.publicDir') ?? './public-uploads',
  );
  app.useStaticAssets(publicUploadDir, { prefix: '/media' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  const port = configService.get<number>('port') ?? 3000;

  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`FarmaSöz backend ${port} portunda çalışıyor.`);
}

bootstrap();
