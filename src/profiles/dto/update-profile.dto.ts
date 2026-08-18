import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class UpdateProfileDto {
  @IsNotEmpty({ message: 'Kullanıcı adı gerekli.' })
  displayName: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsNotEmpty({ message: 'Departman/alan seçimi gerekli.' })
  departmentCategory: string;

  @IsNotEmpty({ message: 'Pozisyon kategorisi seçimi gerekli.' })
  positionCategory: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  yearsExperience?: number;

  @IsBoolean()
  showCompany: boolean;
}
