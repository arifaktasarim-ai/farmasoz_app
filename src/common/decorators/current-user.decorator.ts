import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface CurrentUserPayload {
  userId: string;
  email: string;
  role: string;
  status: string;
}

/// JwtStrategy.validate()'ten dönen payload'ı controller'da kolayca almak için:
/// findMe(@CurrentUser() user: CurrentUserPayload) { ... }
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
