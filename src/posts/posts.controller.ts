import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as os from 'os';

import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateReportDto } from './dto/create-report.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../common/decorators/current-user.decorator';

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const uploadOptions = {
  storage: diskStorage({ destination: os.tmpdir() }),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
    if (!IMAGE_MIME_TYPES.includes(file.mimetype)) {
      return cb(new BadRequestException('Sadece JPEG, PNG veya WEBP görsel yükleyebilirsiniz.'), false);
    }
    cb(null, true);
  },
};

@UseGuards(JwtAuthGuard)
@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get('feed')
  getFeed(
    @CurrentUser() user: CurrentUserPayload,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
  ) {
    return this.postsService.getFeed(user.userId, Number(page), Number(pageSize));
  }

  @Post('posts')
  @UseInterceptors(FileInterceptor('media', uploadOptions))
  createPost(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreatePostDto,
    @UploadedFile() media?: Express.Multer.File,
  ) {
    return this.postsService.createPost(user.userId, dto, media);
  }

  @Get('posts/:id')
  getPost(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.postsService.getPost(user.userId, id);
  }

  @Delete('posts/:id')
  async deletePost(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    await this.postsService.deletePost(user.userId, id, user.role === 'admin');
    return { message: 'Gönderi silindi.' };
  }

  @Post('posts/:id/like')
  async like(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    await this.postsService.like(user.userId, id);
    return { message: 'Beğenildi.' };
  }

  @Delete('posts/:id/like')
  async unlike(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    await this.postsService.unlike(user.userId, id);
    return { message: 'Beğeni kaldırıldı.' };
  }

  @Post('reports')
  async createReport(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateReportDto) {
    await this.postsService.createReport(user.userId, dto.targetType, dto.targetId, dto.reason);
    return { message: 'Şikayetiniz alındı.' };
  }
}
