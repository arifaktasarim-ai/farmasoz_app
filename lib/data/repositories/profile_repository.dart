import '../../core/constants/api_constants.dart';
import '../../core/network/api_client.dart';
import '../models/user.dart';

class ProfileRepository {
  final _dio = ApiClient.instance.dio;

  Future<AppUser> updateProfile({
    required String displayName,
    String? avatarUrl,
    required String departmentCategory,
    required String positionCategory,
    String? city,
    int? yearsExperience,
    required bool showCompany,
  }) async {
    final response = await _dio.patch(ApiConstants.updateProfile, data: {
      'displayName': displayName,
      'avatarUrl': avatarUrl,
      'departmentCategory': departmentCategory,
      'positionCategory': positionCategory,
      'city': city,
      'yearsExperience': yearsExperience,
      'showCompany': showCompany,
    });
    return AppUser.fromJson(response.data as Map<String, dynamic>);
  }

  Future<AppUser> getProfile(String userId) async {
    final response = await _dio.get(ApiConstants.profileById(userId));
    return AppUser.fromJson(response.data as Map<String, dynamic>);
  }
}
