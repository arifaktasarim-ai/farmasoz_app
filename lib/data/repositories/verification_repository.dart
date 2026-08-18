import 'dart:io';

import 'package:dio/dio.dart';

import '../../core/constants/api_constants.dart';
import '../../core/network/api_client.dart';
import '../models/verification_status.dart';

class VerificationRepository {
  final _dio = ApiClient.instance.dio;

  /// Personel kartı fotoğrafını yükler; backend OCR'ı çalıştırır.
  Future<VerificationStatus> uploadDocument(File imageFile) async {
    final formData = FormData.fromMap({
      'document': await MultipartFile.fromFile(imageFile.path),
    });
    final response = await _dio.post(ApiConstants.uploadDocument, data: formData);
    return VerificationStatus.fromJson(response.data as Map<String, dynamic>);
  }

  /// Kamerayla çekilen doğrulama fotoğrafını yükler (galeri desteklenmez —
  /// bu, ekranda ImageSource.camera ile zaten zorlanıyor).
  Future<VerificationStatus> uploadSelfiePhoto(File imageFile) async {
    final formData = FormData.fromMap({
      'selfie': await MultipartFile.fromFile(imageFile.path),
    });
    final response = await _dio.post(ApiConstants.uploadSelfie, data: formData);
    return VerificationStatus.fromJson(response.data as Map<String, dynamic>);
  }

  Future<VerificationStatus> getOcrResult() async {
    final response = await _dio.get(ApiConstants.ocrResult);
    return VerificationStatus.fromJson(response.data as Map<String, dynamic>);
  }

  /// Kullanıcı OCR sonucunu onaylar (bilgileri DEĞİŞTİREMEZ, sadece onaylar
  /// ya da kartı yeniden yükler).
  Future<VerificationStatus> confirmOcrResult() async {
    final response = await _dio.post(ApiConstants.confirmOrReupload, data: {
      'action': 'confirm',
    });
    return VerificationStatus.fromJson(response.data as Map<String, dynamic>);
  }

  Future<void> sendOtp() async {
    await _dio.post(ApiConstants.sendOtp);
  }

  Future<VerificationStatus> verifyOtp(String code) async {
    final response = await _dio.post(ApiConstants.verifyOtp, data: {'code': code});
    return VerificationStatus.fromJson(response.data as Map<String, dynamic>);
  }

  Future<VerificationStatus> getStatus() async {
    final response = await _dio.get(ApiConstants.verificationStatus);
    return VerificationStatus.fromJson(response.data as Map<String, dynamic>);
  }

  /// Bekleyen peer doğrulama istekleri (bu kullanıcının doğrulaması istenenler).
  Future<List<PeerVerificationRequest>> getPendingPeerRequests() async {
    final response = await _dio.get('/verification/peer-requests');
    final list = response.data as List;
    return list
        .map((e) => PeerVerificationRequest.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  /// response: "yes" | "no" | "dont_know"
  Future<void> respondToPeerRequest({
    required String verificationId,
    required String response,
  }) async {
    await _dio.post(
      ApiConstants.peerResponse(verificationId),
      data: {'response': response},
    );
  }
}
