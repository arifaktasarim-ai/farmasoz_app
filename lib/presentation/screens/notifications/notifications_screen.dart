import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:timeago/timeago.dart' as timeago;

import '../../../core/theme/app_theme.dart';
import '../../../data/models/notification.dart';
import '../../../data/models/verification_status.dart';
import '../../../providers/notification_provider.dart';
import '../../../providers/verification_provider.dart';
import '../verification/peer_verification_request_screen.dart';

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  IconData _iconFor(NotificationType type) {
    switch (type) {
      case NotificationType.newComment:
        return Icons.mode_comment_outlined;
      case NotificationType.newLike:
        return Icons.favorite_border;
      case NotificationType.verificationUpdate:
        return Icons.verified_outlined;
      case NotificationType.peerVerificationRequest:
        return Icons.people_outline;
      case NotificationType.system:
        return Icons.campaign_outlined;
    }
  }

  Future<void> _handleTap(
      BuildContext context, WidgetRef ref, AppNotification notification) async {
    await ref.read(notificationsProvider.notifier).markAsRead(notification.id);

    if (notification.type == NotificationType.peerVerificationRequest) {
      final verificationId = notification.payload['verificationId'] as String?;
      if (verificationId == null) return;
      final request = PeerVerificationRequest(
        verificationId: verificationId,
        maskedFullName: notification.payload['fullName'] as String? ?? '',
        maskedPositionTitle: notification.payload['positionTitle'] as String? ?? '',
        maskedEmail: notification.payload['maskedEmail'] as String? ?? '',
      );
      if (context.mounted) {
        Navigator.of(context).push(
          MaterialPageRoute(
              builder: (_) => PeerVerificationRequestScreen(request: request)),
        );
      }
    }
    // Diğer bildirim tipleri için (yeni yorum/beğeni) ilgili gönderiye
    // yönlendirme, feed repository'den post çekilerek eklenebilir (Faz 2).
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final notificationsAsync = ref.watch(notificationsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Bildirimler')),
      body: notificationsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(
          child: OutlinedButton(
            onPressed: () => ref.read(notificationsProvider.notifier).refresh(),
            child: const Text('Tekrar Dene'),
          ),
        ),
        data: (items) {
          if (items.isEmpty) {
            return Center(
              child: Text('Henüz bildirimin yok.',
                  style: TextStyle(color: Colors.grey.shade600)),
            );
          }
          return RefreshIndicator(
            onRefresh: () => ref.read(notificationsProvider.notifier).refresh(),
            child: ListView.separated(
              itemCount: items.length,
              separatorBuilder: (_, __) => const Divider(height: 1),
              itemBuilder: (context, index) {
                final n = items[index];
                return ListTile(
                  leading: CircleAvatar(
                    backgroundColor: n.isRead
                        ? Colors.grey.shade200
                        : AppColors.turquoise.withOpacity(0.15),
                    child: Icon(_iconFor(n.type),
                        size: 20,
                        color: n.isRead ? Colors.grey.shade600 : AppColors.turquoise),
                  ),
                  title: Text(n.title,
                      style: TextStyle(
                          fontWeight: n.isRead ? FontWeight.normal : FontWeight.w600)),
                  subtitle: Text(n.body),
                  trailing: Text(timeago.format(n.createdAt, locale: 'tr'),
                      style: TextStyle(fontSize: 11, color: Colors.grey.shade500)),
                  onTap: () => _handleTap(context, ref, n),
                );
              },
            ),
          );
        },
      ),
    );
  }
}
