import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';

import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('posts/:postId/comments')
  getComments(@Param('postId') postId: string) {
    return this.commentsService.getComments(postId);
  }

  @Post('posts/:postId/comments')
  addComment(
    @CurrentUser() user: CurrentUserPayload,
    @Param('postId') postId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.addComment(user.userId, postId, dto.content);
  }

  @Delete('comments/:id')
  async deleteComment(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    await this.commentsService.deleteComment(user.userId, id, user.role === 'admin');
    return { message: 'Yorum silindi.' };
  }
}
