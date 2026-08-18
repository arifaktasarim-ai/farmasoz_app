import { IsEmail, IsNotEmpty, MinLength, IsPhoneNumber, IsOptional } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty({ message: 'Ad soyad gerekli.' })
  fullName: string;

  @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin.' })
  email: string;

  @IsOptional()
  @IsPhoneNumber('TR', { message: 'Geçerli bir telefon numarası girin.' })
  phoneNumber?: string;

  @MinLength(8, { message: 'Şifre en az 8 karakter olmalıdır.' })
  password: string;
}
