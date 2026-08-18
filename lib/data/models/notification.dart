enum NotificationType {
  newComment,
  newLike,
  verificationUpdate,
  peerVerificationRequest,
  system,
}

NotificationType _typeFromString(String value) {
  switch (value) {
    case 'new_comment':
      return NotificationType.newComment;
    case 'new_like':
      return NotificationType.newLike;
    case 'verification_update':
      return NotificationType.verificationUpdate;
    case 'peer_verification_request':
      return NotificationType.peerVerificationRequest;
    default:
      return NotificationType.system;
  }
}

class AppNotification {
  final String id;
  final NotificationType type;
  final String title;
  final String body;
  final Map<String, dynamic> payload;
  final bool isRead;
  final DateTime createdAt;

  const AppNotification({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    required this.payload,
    required this.isRead,
    required this.createdAt,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: json['id'] as String,
      type: _typeFromString(json['type'] as String? ?? 'system'),
      title: json['title'] as String? ?? 'FarmaSöz',
      body: json['body'] as String? ?? '',
      payload: (json['payload'] as Map<String, dynamic>?) ?? {},
      isRead: json['readAt'] != null,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }
}
