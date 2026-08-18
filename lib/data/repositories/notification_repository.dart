import '../../core/constants/api_constants.dart';
import '../../core/network/api_client.dart';
import '../models/notification.dart';

class NotificationRepository {
  final _dio = ApiClient.instance.dio;

  Future<List<AppNotification>> getNotifications() async {
    final response = await _dio.get(ApiConstants.notifications);
    final list = response.data as List;
    return list.map((e) => AppNotification.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<void> markAsRead(String id) async {
    await _dio.patch(ApiConstants.markNotificationRead(id));
  }
}
