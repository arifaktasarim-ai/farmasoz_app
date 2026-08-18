import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getComments(postId: string) {
    const comments = await this.prisma.comment.findMany({
      where: { postId, deletedAt: null },
      include: { author: { include: { profile: true } } },
      orderBy: { createdAt: 'asc' },
    });

    return comments.map((c) => ({
      id: c.id,
      postId: c.postId,
      authorDisplayName: c.author.profile?.displayName ?? 'FarmaSöz Üyesi',
      authorAvatarUrl: c.author.profile?.avatarUrl ?? null,
      content: c.content,
      createdAt: c.createdAt,
    }));
  }

  async addComment(userId: string, postId: string, content: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Gönderi bulunamadı.');

    const [comment] = await this.prisma.$transaction([
      this.prisma.comment.create({
        data: { postId, userId, content },
        include: { author: { include: { profile: true } } },
      }),
      this.prisma.post.update({
        where: { id: postId },
        data: { commentCount: { increment: 1 } },
      }),
    ]);

    if (post.userId !== userId) {
      await this.prisma.notification.create({
        data: {
          userId: post.userId,
          type: 'new_comment',
          payload: { postId, commentId: comment.id },
        },
      });
    }

    return {
      id: comment.id,
      postId: comment.postId,
      authorDisplayName: comment.author.profile?.displayName ?? 'FarmaSöz Üyesi',
      authorAvatarUrl: comment.author.profile?.avatarUrl ?? null,
      content: comment.content,
      createdAt: comment.createdAt,
    };
  }

  async deleteComment(userId: string, commentId: string, isAdmin: boolean) {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('Yorum bulunamadı.');
    if (comment.userId !== userId && !isAdmin) {
      throw new ForbiddenException('Bu yorumu silme yetkiniz yok.');
    }

    await this.prisma.$transaction([
      this.prisma.comment.update({ where: { id: commentId }, data: { deletedAt: new Date() } }),
      this.prisma.post.update({
        where: { id: comment.postId },
        data: { commentCount: { decrement: 1 } },
      }),
    ]);
  }
}
