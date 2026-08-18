import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PostMediaStorageService } from './post-media-storage.service';
import * as path from 'path';

export interface FeedItem {
  id: string;
  authorId: string;
  authorDisplayName: string;
  authorAvatarUrl: string | null;
  authorVerified: boolean;
  category: string;
  content: string;
  mediaUrl: string | null;
  isNews: boolean;
  newsSourceName: string | null;
  newsSourceUrl: string | null;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  createdAt: Date;
}

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaStorage: PostMediaStorageService,
  ) {}

  /// Madde 14: haberler kullanıcı gönderilerinden DB'de ayrı tutulur
  /// (ayrı tablo), ama ana sayfa akışında (API seviyesinde) zaman sırasına
  /// göre birleştirilir.
  async getFeed(userId: string, page: number, pageSize: number): Promise<{ items: FeedItem[] }> {
    const skip = (page - 1) * pageSize;

    const [posts, news, myLikes] = await Promise.all([
      this.prisma.post.findMany({
        where: { deletedAt: null },
        include: { author: { include: { profile: true } } },
        orderBy: { createdAt: 'desc' },
        take: pageSize * page,
      }),
      this.prisma.news.findMany({
        orderBy: { publishedAt: 'desc' },
        take: pageSize * page,
      }),
      this.prisma.like.findMany({ where: { userId }, select: { postId: true } }),
    ]);

    const likedPostIds = new Set(myLikes.map((l) => l.postId));

    const postItems: FeedItem[] = posts.map((p) => ({
      id: p.id,
      authorId: p.userId,
      authorDisplayName: p.author.profile?.displayName ?? 'FarmaSöz Üyesi',
      authorAvatarUrl: p.author.profile?.avatarUrl ?? null,
      authorVerified: p.author.status === 'approved',
      category: p.category,
      content: p.content,
      mediaUrl: p.mediaUrl,
      isNews: false,
      newsSourceName: null,
      newsSourceUrl: null,
      likeCount: p.likeCount,
      commentCount: p.commentCount,
      likedByMe: likedPostIds.has(p.id),
      createdAt: p.createdAt,
    }));

    const newsItems: FeedItem[] = news.map((n) => ({
      id: n.id,
      authorId: '',
      authorDisplayName: n.sourceName ?? 'FarmaSöz Haber',
      authorAvatarUrl: null,
      authorVerified: true,
      category: n.category ?? 'sektorHaberleri',
      content: n.summary ?? n.title,
      mediaUrl: n.imageUrl,
      isNews: true,
      newsSourceName: n.sourceName,
      newsSourceUrl: n.sourceUrl,
      likeCount: 0,
      commentCount: 0,
      likedByMe: false,
      createdAt: n.publishedAt,
    }));

    const merged = [...postItems, ...newsItems].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );

    return { items: merged.slice(skip, skip + pageSize) };
  }

  async createPost(
    userId: string,
    data: { content: string; category: string },
    mediaFile?: Express.Multer.File,
  ) {
    let mediaUrl: string | null = null;
    if (mediaFile) {
      const extension = path.extname(mediaFile.originalname) || '.jpg';
      mediaUrl = await this.mediaStorage.saveFile(mediaFile.path, extension);
    }

    const post = await this.prisma.post.create({
      data: {
        userId,
        category: data.category as any,
        content: data.content,
        mediaUrl,
      },
      include: { author: { include: { profile: true } } },
    });

    return this.toResponse(post, false);
  }

  async getPost(userId: string, postId: string) {
    const post = await this.prisma.post.findFirst({
      where: { id: postId, deletedAt: null },
      include: { author: { include: { profile: true } } },
    });
    if (!post) throw new NotFoundException('Gönderi bulunamadı.');

    const liked = await this.prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    return this.toResponse(post, !!liked);
  }

  async deletePost(userId: string, postId: string, isAdmin: boolean) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Gönderi bulunamadı.');
    if (post.userId !== userId && !isAdmin) {
      throw new ForbiddenException('Bu gönderiyi silme yetkiniz yok.');
    }
    await this.prisma.post.update({ where: { id: postId }, data: { deletedAt: new Date() } });
  }

  async like(userId: string, postId: string) {
    const existing = await this.prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    });
    if (existing) return; // zaten beğenilmiş, sessizce geç (idempotent)

    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Gönderi bulunamadı.');

    await this.prisma.$transaction([
      this.prisma.like.create({ data: { postId, userId } }),
      this.prisma.post.update({ where: { id: postId }, data: { likeCount: { increment: 1 } } }),
    ]);

    if (post.userId !== userId) {
      await this.prisma.notification.create({
        data: {
          userId: post.userId,
          type: 'new_like',
          payload: { postId },
        },
      });
    }
  }

  async unlike(userId: string, postId: string) {
    const existing = await this.prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    });
    if (!existing) return;

    await this.prisma.$transaction([
      this.prisma.like.delete({ where: { postId_userId: { postId, userId } } }),
      this.prisma.post.update({ where: { id: postId }, data: { likeCount: { decrement: 1 } } }),
    ]);
  }

  async createReport(reporterId: string, targetType: string, targetId: string, reason: string) {
    await this.prisma.report.create({
      data: { reporterId, targetType, targetId, reason },
    });
  }

  private toResponse(
    post: {
      id: string;
      userId: string;
      category: string;
      content: string;
      mediaUrl: string | null;
      likeCount: number;
      commentCount: number;
      createdAt: Date;
      author: { status: string; profile: { displayName: string; avatarUrl: string | null } | null };
    },
    likedByMe: boolean,
  ): FeedItem {
    return {
      id: post.id,
      authorId: post.userId,
      authorDisplayName: post.author.profile?.displayName ?? 'FarmaSöz Üyesi',
      authorAvatarUrl: post.author.profile?.avatarUrl ?? null,
      authorVerified: post.author.status === 'approved',
      category: post.category,
      content: post.content,
      mediaUrl: post.mediaUrl,
      isNews: false,
      newsSourceName: null,
      newsSourceUrl: null,
      likeCount: post.likeCount,
      commentCount: post.commentCount,
      likedByMe,
      createdAt: post.createdAt,
    };
  }
}
