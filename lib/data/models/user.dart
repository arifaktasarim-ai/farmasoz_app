enum UserStatus {
  pendingVerification,
  pendingReview,
  approved,
  rejected,
  suspended,
}

UserStatus userStatusFromString(String value) {
  switch (value) {
    case 'pending_verification':
      return UserStatus.pendingVerification;
    case 'pending_review':
      return UserStatus.pendingReview;
    case 'approved':
      return UserStatus.approved;
    case 'rejected':
      return UserStatus.rejected;
    case 'suspended':
      return UserStatus.suspended;
    default:
      return UserStatus.pendingVerification;
  }
}

class AppUser {
  final String id;
  final String email;
  final String? phoneNumber;
  final UserStatus status;
  final bool showCompany;

  // Profil bilgileri (varsa)
  final String? displayName;
  final String? avatarUrl;
  final String? departmentCategory;
  final String? positionCategory;
  final String? city;
  final int? yearsExperience;

  const AppUser({
    required this.id,
    required this.email,
    this.phoneNumber,
    required this.status,
    required this.showCompany,
    this.displayName,
    this.avatarUrl,
    this.departmentCategory,
    this.positionCategory,
    this.city,
    this.yearsExperience,
  });

  bool get isVerified => status == UserStatus.approved;
  bool get hasProfile => displayName != null && displayName!.isNotEmpty;

  factory AppUser.fromJson(Map<String, dynamic> json) {
    return AppUser(
      id: json['id'] as String,
      email: json['email'] as String,
      phoneNumber: json['phoneNumber'] as String?,
      status: userStatusFromString(json['status'] as String? ?? 'pending_verification'),
      showCompany: json['showCompany'] as bool? ?? false,
      displayName: json['displayName'] as String?,
      avatarUrl: json['avatarUrl'] as String?,
      departmentCategory: json['departmentCategory'] as String?,
      positionCategory: json['positionCategory'] as String?,
      city: json['city'] as String?,
      yearsExperience: json['yearsExperience'] as int?,
    );
  }
}
