import { IsIn } from 'class-validator';

export class PeerResponseDto {
  @IsIn(['yes', 'no', 'dont_know'], {
    message: "response 'yes', 'no' veya 'dont_know' olmalıdır.",
  })
  response: 'yes' | 'no' | 'dont_know';
}
