import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';

import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  getAll(@CurrentUser() user: CurrentUserPayload) {
    return this.notificationsService.getForUser(user.userId);
  }

  @Patch(':id/read')
  async markAsRead(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    await this.notificationsService.markAsRead(user.userId, id);
    return { message: 'Bildirim okundu olarak işaretlendi.' };
  }
}
