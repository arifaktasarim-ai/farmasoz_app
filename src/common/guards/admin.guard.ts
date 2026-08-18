import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

/// Admin-only endpoint'lerde JwtAuthGuard'dan SONRA kullanılır:
/// @UseGuards(JwtAuthGuard, AdminGuard)
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || user.role !== 'admin') {
      throw new ForbiddenException('Bu işlem için yönetici yetkisi gereklidir.');
    }
    return true;
  }
}
