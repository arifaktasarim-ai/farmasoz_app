import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';

import { ProfilesService } from './profiles.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller()
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get('profile/me')
  getMe(@CurrentUser() user: CurrentUserPayload) {
    return this.profilesService.getMe(user.userId);
  }

  @Patch('profile/me')
  updateMe(@CurrentUser() user: CurrentUserPayload, @Body() dto: UpdateProfileDto) {
    return this.profilesService.updateMe(user.userId, dto);
  }

  @Get('profile/:userId')
  getPublicProfile(@Param('userId') userId: string) {
    return this.profilesService.getPublicProfile(userId);
  }
}
