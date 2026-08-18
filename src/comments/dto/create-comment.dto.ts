import { IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @IsNotEmpty({ message: 'Yorum boş olamaz.' })
  @MaxLength(2000, { message: 'Yorum çok uzun.' })
  content: string;
}
