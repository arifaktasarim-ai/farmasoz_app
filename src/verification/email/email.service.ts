import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('smtp.host');
    if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: this.configService.get<number>('smtp.port'),
        secure: false,
        auth: {
          user: this.configService.get<string>('smtp.user'),
          pass: this.configService.get<string>('smtp.pass'),
        },
      });
    }
  }

  async sendOtpCode(toEmail: string, code: string): Promise<void> {
    const from = this.configService.get<string>('smtp.from');

    if (!this.transporter) {
      // SMTP ayarlanmamışsa (dev ortamı) kodu konsola yaz — production'da
      // SMTP_HOST mutlaka ayarlanmalı, aksi halde kullanıcılar kod alamaz.
      this.logger.warn(
        `SMTP yapılandırılmamış — OTP kodu gönderilmedi, sadece loglanıyor. ` +
          `${toEmail} -> ${code}`,
      );
      return;
    }

    await this.transporter.sendMail({
      from,
      to: toEmail,
      subject: 'FarmaSöz doğrulama kodunuz',
      text: `FarmaSöz doğrulama kodunuz: ${code}\n\nBu kod 10 dakika içinde geçerliliğini yitirecektir.`,
      html: `<p>FarmaSöz doğrulama kodunuz: <b style="font-size:20px">${code}</b></p>
             <p>Bu kod 10 dakika içinde geçerliliğini yitirecektir.</p>`,
    });
  }
}
