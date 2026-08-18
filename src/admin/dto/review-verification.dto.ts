import { IsOptional, IsString } from 'class-validator';

export class RejectVerificationDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

export class RequestInfoDto {
  @IsString()
  message: string;
}
