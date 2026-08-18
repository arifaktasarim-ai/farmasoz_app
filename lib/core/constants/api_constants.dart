/// Backend base URL - Faz 1 backend'i deploy edildiğinde burayı güncelle.
/// Geliştirme sırasında local backend için Android emülatörde 10.0.2.2 kullanılır.
class ApiConstants {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://192.168.1.106:3000',
  );

  // Auth
  static const register = '/auth/register';
  static const login = '/auth/login';
  static const refresh = '/auth/refresh';
  static const logout = '/auth/logout';
  static const me = '/profile/me';

  // Doğrulama
  static const uploadDocument = '/verification/upload-document';
  static const uploadSelfie = '/verification/upload-selfie';
  static const ocrResult = '/verification/ocr-result';
  static const confirmOrReupload = '/verification/confirm-or-reupload';
  static const sendOtp = '/verification/send-otp';
  static const verifyOtp = '/verification/verify-otp';
  static const verificationStatus = '/verification/status';
  static String peerResponse(String verificationId) =>
      '/verification/peer-response/$verificationId';

  // Profil
  static const updateProfile = '/profile/me';
  static String profileById(String userId) => '/profile/$userId';

  // Akış / içerik
  static const feed = '/feed';
  static const posts = '/posts';
  static String postById(String id) => '/posts/$id';
  static String likePost(String id) => '/posts/$id/like';
  static String comments(String postId) => '/posts/$postId/comments';
  static String commentById(String id) => '/comments/$id';

  // Bildirim
  static const notifications = '/notifications';
  static String markNotificationRead(String id) => '/notifications/$id/read';
}
