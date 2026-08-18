import '../../core/network/api_client.dart';
import '../../core/constants/api_constants.dart';
import '../../core/storage/secure_storage_service.dart';
import '../models/user.dart';

class AuthRepository {
  final _dio = ApiClient.instance.dio;

  Future<void> register({
    required String fullName,
    required String email,
    required String phoneNumber,
    required String password,
  }) async {
    await _dio.post(ApiConstants.register, data: {
      'fullName': fullName,
      'email': email,
      'phoneNumber': phoneNumber,
      'password': password,
    });
  }

  Future<AppUser> login({required String email, required String password}) async {
    final response = await _dio.post(ApiConstants.login, data: {
      'email': email,
      'password': password,
    });

    await SecureStorageService.instance.saveTokens(
      accessToken: response.data['accessToken'] as String,
      refreshToken: response.data['refreshToken'] as String,
    );

    return AppUser.fromJson(response.data['user'] as Map<String, dynamic>);
  }

  Future<AppUser> getMe() async {
    final response = await _dio.get(ApiConstants.me);
    return AppUser.fromJson(response.data as Map<String, dynamic>);
  }

  Future<void> logout() async {
    try {
      await _dio.post(ApiConstants.logout);
    } finally {
      await SecureStorageService.instance.clear();
    }
  }
}
