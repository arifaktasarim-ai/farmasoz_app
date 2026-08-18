import { IsBoolean, IsIn, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateJobTitleDto {
  @IsNotEmpty({ message: 'Unvan metni gerekli.' })
  titleText: string;

  @IsIn(['allowed', 'restricted'], { message: "classification 'allowed' veya 'restricted' olmalıdır." })
  classification: 'allowed' | 'restricted';

  @IsOptional()
  language?: string;
}

export class UpdateJobTitleDto {
  @IsBoolean()
  isActive: boolean;
}

export class AddCompanyDomainDto {
  @IsNotEmpty({ message: 'Domain gerekli.' })
  domain: string;
}
