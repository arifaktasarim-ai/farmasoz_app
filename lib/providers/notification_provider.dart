import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models/notification.dart';
import '../data/repositories/notification_repository.dart';

final notificationRepositoryProvider = Provider((ref) => NotificationRepository());

final notificationsProvider =
    StateNotifierProvider<NotificationsNotifier, AsyncValue<List<AppNotification>>>(
        (ref) {
  return NotificationsNotifier(ref.watch(notificationRepositoryProvider));
});

class NotificationsNotifier extends StateNotifier<AsyncValue<List<AppNotification>>> {
  NotificationsNotifier(this._repository) : super(const AsyncValue.loading()) {
    refresh();
  }

  final NotificationRepository _repository;

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    try {
      final items = await _repository.getNotifications();
      state = AsyncValue.data(items);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> markAsRead(String id) async {
    await _repository.markAsRead(id);
    final current = state.value;
    if (current == null) return;
    state = AsyncValue.data([
      for (final n in current)
        if (n.id == id)
          AppNotification(
            id: n.id,
            type: n.type,
            title: n.title,
            body: n.body,
            payload: n.payload,
            isRead: true,
            createdAt: n.createdAt,
          )
        else
          n,
    ]);
  }

  int get unreadCount =>
      state.value?.where((n) => !n.isRead).length ?? 0;
}
