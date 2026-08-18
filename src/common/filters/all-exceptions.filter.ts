import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

/// Mimari dokümanı madde 34: "Her aşamada kullanıcıya teknik hata yerine
/// anlaşılır Türkçe mesaj göster." Bu filtre tüm hataları tek formata sokar:
/// { statusCode, message, error }
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    let message = 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';

    if (isHttpException) {
      const responseBody = exception.getResponse();
      if (typeof responseBody === 'string') {
        message = responseBody;
      } else if (typeof responseBody === 'object' && responseBody !== null) {
        const body = responseBody as Record<string, unknown>;
        if (Array.isArray(body.message)) {
          message = body.message.join(' ');
        } else if (typeof body.message === 'string') {
          message = body.message;
        }
      }
    }

    response.status(status).json({
      statusCode: status,
      message,
    });
  }
}
