import { IsIn } from 'class-validator';

export class ConfirmOcrDto {
  @IsIn(['confirm'], { message: "action 'confirm' olmalıdır." })
  action: 'confirm';
}
