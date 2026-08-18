import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { PostMediaStorageService } from './post-media-storage.service';

@Module({
  controllers: [PostsController],
  providers: [PostsService, PostMediaStorageService],
  exports: [PostMediaStorageService],
})
export class PostsModule {}
