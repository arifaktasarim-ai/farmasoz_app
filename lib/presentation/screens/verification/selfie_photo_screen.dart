import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/network/api_client.dart';
import '../../../providers/verification_provider.dart';
import '../../widgets/common_widgets.dart';
import 'ocr_result_screen.dart';

/// Personel kartı yüklendikten hemen sonra çekilir. Bilinçli olarak SADECE
/// kamera kullanılır (ImageSource.gallery YOK) — amacı o an, o kişinin canlı
/// bir fotoğrafını almak; galeriden eski/başkasına ait bir fotoğraf
/// seçilmesini engellemek. Bu fotoğraf, aynı firmadan rastgele seçilen 5
/// doğrulayıcıya (peer verification) kişiyi görsel olarak tanımaları için
/// gösterilecek.
class SelfiePhotoScreen extends ConsumerStatefulWidget {
  const SelfiePhotoScreen({super.key});

  @override
  ConsumerState<SelfiePhotoScreen> createState() => _SelfiePhotoScreenState();
}

class _SelfiePhotoScreenState extends ConsumerState<SelfiePhotoScreen> {
  File? _selfieImage;
  bool _uploading = false;
  bool _capturing = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    // Ekran açılır açılmaz kamerayı otomatik tetikle — kullanıcı ekstra
    // dokunmadan doğrudan fotoğraf çekme deneyimine geçsin.
    WidgetsBinding.instance.addPostFrameCallback((_) => _takePhoto());
  }

  Future<void> _takePhoto() async {
    setState(() {
      _capturing = true;
      _error = null;
    });
    try {
      final picker = ImagePicker();
      // Bilerek SADECE ImageSource.camera kullanılıyor. Galeriden seçim
      // seçeneği bu ekranda YOK.
      final picked = await picker.pickImage(
        source: ImageSource.camera,
        preferredCameraDevice: CameraDevice.front,
        imageQuality: 85,
      );
      if (picked != null) {
        setState(() => _selfieImage = File(picked.path));
      }
    } catch (e) {
      setState(() => _error = 'Kameraya erişilemedi. Kamera izni verildiğinden emin olun.');
    } finally {
      if (mounted) setState(() => _capturing = false);
    }
  }

  Future<void> _upload() async {
    if (_selfieImage == null) return;
    setState(() {
      _uploading = true;
      _error = null;
    });
    try {
      await ref.read(verificationRepositoryProvider).uploadSelfiePhoto(_selfieImage!);
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const OcrResultScreen()),
      );
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _uploading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Doğrulama Fotoğrafı'),
        automaticallyImplyLeading: false,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Şimdi kameranla bir doğrulama fotoğrafı çekmeni istiyoruz. '
              'Bu fotoğraf, aynı firmadan doğrulanmış birkaç çalışana seni '
              'tanıyıp tanımadıkları sorulurken gösterilecek. Güvenlik '
              'amacıyla galeriden fotoğraf yükleyemezsin — sadece o an '
              'kamerayla çekim yapılabilir.',
              style: TextStyle(fontSize: 13, color: Colors.black54, height: 1.5),
            ),
            const SizedBox(height: 20),
            if (_error != null) ErrorBanner(message: _error!),
            Expanded(
              child: Container(
                width: double.infinity,
                decoration: BoxDecoration(
                  color: Colors.grey.shade100,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.grey.shade300),
                ),
                child: _capturing
                    ? const Center(child: CircularProgressIndicator())
                    : _selfieImage == null
                        ? Center(
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(Icons.camera_alt_outlined,
                                    size: 48, color: Colors.grey.shade400),
                                const SizedBox(height: 8),
                                Text('Henüz fotoğraf çekilmedi',
                                    style: TextStyle(color: Colors.grey.shade600)),
                              ],
                            ),
                          )
                        : ClipRRect(
                            borderRadius: BorderRadius.circular(16),
                            child: Image.file(_selfieImage!, fit: BoxFit.cover),
                          ),
              ),
            ),
            const SizedBox(height: 16),
            OutlinedButton.icon(
              onPressed: _capturing ? null : _takePhoto,
              icon: const Icon(Icons.camera_alt_outlined),
              label: Text(_selfieImage == null ? 'Fotoğraf Çek' : 'Yeniden Çek'),
            ),
            const SizedBox(height: 12),
            PrimaryButton(
              label: 'Devam Et',
              onPressed: _selfieImage == null ? null : _upload,
              loading: _uploading,
            ),
          ],
        ),
      ),
    );
  }
}
