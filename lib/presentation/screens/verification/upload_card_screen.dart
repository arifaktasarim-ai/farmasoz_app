import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/network/api_client.dart';
import '../../../providers/verification_provider.dart';
import '../../widgets/common_widgets.dart';
import 'selfie_photo_screen.dart';

class UploadCardScreen extends ConsumerStatefulWidget {
  const UploadCardScreen({super.key});

  @override
  ConsumerState<UploadCardScreen> createState() => _UploadCardScreenState();
}

class _UploadCardScreenState extends ConsumerState<UploadCardScreen> {
  File? _selectedImage;
  bool _uploading = false;
  String? _error;

  Future<void> _pickImage(ImageSource source) async {
    final picker = ImagePicker();
    final picked = await picker.pickImage(source: source, imageQuality: 85);
    if (picked != null) {
      setState(() => _selectedImage = File(picked.path));
    }
  }

  Future<void> _upload() async {
    if (_selectedImage == null) return;
    setState(() {
      _uploading = true;
      _error = null;
    });

    try {
      await ref.read(verificationRepositoryProvider).uploadDocument(_selectedImage!);
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const SelfiePhotoScreen()),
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
      appBar: AppBar(title: const Text('Personel Kartı Yükleme')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'FarmaSöz yalnızca ilaç sektöründe çalışan doğrulanmış çalışanlara '
              'açıktır. Yüklediğiniz personel kartı yalnızca kimlik ve çalışanlık '
              'doğrulaması amacıyla kullanılacaktır.',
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
                child: _selectedImage == null
                    ? Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.badge_outlined, size: 48, color: Colors.grey.shade400),
                            const SizedBox(height: 8),
                            Text('Personel kartı fotoğrafı seçilmedi',
                                style: TextStyle(color: Colors.grey.shade600)),
                          ],
                        ),
                      )
                    : ClipRRect(
                        borderRadius: BorderRadius.circular(16),
                        child: Image.file(_selectedImage!, fit: BoxFit.cover),
                      ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => _pickImage(ImageSource.camera),
                    icon: const Icon(Icons.camera_alt_outlined),
                    label: const Text('Kamera'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => _pickImage(ImageSource.gallery),
                    icon: const Icon(Icons.photo_library_outlined),
                    label: const Text('Galeri'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            PrimaryButton(
              label: 'Kartı Yükle ve Devam Et',
              onPressed: _selectedImage == null ? null : _upload,
              loading: _uploading,
            ),
          ],
        ),
      ),
    );
  }
}
