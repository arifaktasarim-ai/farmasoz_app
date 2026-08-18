import { IsIn, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateReportDto {
  @IsIn(['post', 'comment'], { message: "targetType 'post' veya 'comment' olmalıdır." })
  targetType: 'post' | 'comment';

  @IsUUID()
  targetId: string;

  @IsNotEmpty({ message: 'Şikayet nedeni gerekli.' })
  reason: string;
}
