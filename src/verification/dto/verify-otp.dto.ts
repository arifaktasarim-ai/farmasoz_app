import { IsNotEmpty, Length } from 'class-validator';

export class VerifyOtpDto {
  @IsNotEmpty()
  @Length(6, 6, { message: 'Kod 6 haneli olmalıdır.' })
  code: string;
}
