import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getForUser(userId: string) {
    const notifications = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return notifications.map((n) => ({
      id: n.id,
      type: n.type,
      title: this.titleFor(n.type),
      body: this.bodyFor(n.type, n.payload as Record<string, unknown> | null),
      payload: n.payload,
      readAt: n.readAt,
      createdAt: n.createdAt,
    }));
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });
    if (!notification) throw new NotFoundException('Bildirim bulunamadı.');
    if (notification.userId !== userId) {
      throw new ForbiddenException('Bu bildirime erişim yetkiniz yok.');
    }

    await this.prisma.notification.update({
      where: { id: notificationId },
      data: { readAt: new Date() },
    });
  }

  private titleFor(type: string): string {
    switch (type) {
      case 'new_comment':
        return 'Yeni yorum';
      case 'new_like':
        return 'Yeni beğeni';
      case 'verification_update':
        return 'Üyelik durumu güncellendi';
      case 'peer_verification_request':
        return 'Çalışan doğrulama isteği';
      default:
        return 'FarmaSöz';
    }
  }

  private bodyFor(type: string, payload: Record<string, unknown> | null): string {
    switch (type) {
      case 'verification_update':
        return payload?.stage === 'approved'
          ? 'Üyeliğiniz onaylandı, artık FarmaSöz\'ü kullanabilirsiniz.'
          : 'Başvurunuzun durumu güncellendi.';
      case 'peer_verification_request':
        return 'Bir çalışma arkadaşınızın kimliğini doğrulamanız isteniyor.';
      default:
        return '';
    }
  }
}
