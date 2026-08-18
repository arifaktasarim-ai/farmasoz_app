import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/// Korumalı tüm endpoint'lerde kullanılır: @UseGuards(JwtAuthGuard)
/// Authorization: Bearer <accessToken> header'ını doğrular.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
