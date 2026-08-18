import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/verification_status.dart';
import '../../../providers/verification_provider.dart';
import '../../widgets/common_widgets.dart';

/// Zaten onaylı bir kullanıcıya, aynı firmadan yeni bir üyeyi tanıyıp
/// tanımadığı sorulur. Kurumsal e-posta ASLA açık gösterilmez (madde 7).
class PeerVerificationRequestScreen extends ConsumerStatefulWidget {
  const PeerVerificationRequestScreen({super.key, required this.request});

  final PeerVerificationRequest request;

  @override
  ConsumerState<PeerVerificationRequestScreen> createState() =>
      _PeerVerificationRequestScreenState();
}

class _PeerVerificationRequestScreenState
    extends ConsumerState<PeerVerificationRequestScreen> {
  bool _submitting = false;
  String? _error;

  Future<void> _respond(String response) async {
    setState(() {
      _submitting = true;
      _error = null;
    });
    try {
      await ref.read(verificationRepositoryProvider).respondToPeerRequest(
            verificationId: widget.request.verificationId,
            response: response,
          );
      if (mounted) Navigator.of(context).pop(true);
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final r = widget.request;
    return Scaffold(
      appBar: AppBar(title: const Text('Çalışan Doğrulama')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Bu kişinin aynı şirketinizde çalıştığını doğrulayabiliyor musunuz?',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 20),
            if (_error != null) ErrorBanner(message: _error!),
            if (r.selfiePhotoUrl != null) ...[
              ClipRRect(
                borderRadius: BorderRadius.circular(16),
                child: CachedNetworkImage(
                  imageUrl: r.selfiePhotoUrl!,
                  height: 220,
                  width: double.infinity,
                  fit: BoxFit.cover,
                  placeholder: (_, __) => Container(
                    height: 220,
                    color: Colors.grey.shade200,
                    child: const Center(child: CircularProgressIndicator()),
                  ),
                  errorWidget: (_, __, ___) => Container(
                    height: 220,
                    color: Colors.grey.shade200,
                    child: const Center(child: Icon(Icons.person, size: 48)),
                  ),
                ),
              ),
              const SizedBox(height: 16),
            ],
            LockedInfoField(label: 'Ad Soyad', value: r.maskedFullName),
            LockedInfoField(label: 'Pozisyon', value: r.maskedPositionTitle),
            LockedInfoField(label: 'E-posta', value: r.maskedEmail),
            const Spacer(),
            PrimaryButton(
              label: 'Evet, Bilgiler Doğru',
              onPressed: _submitting ? null : () => _respond('yes'),
              loading: _submitting,
            ),
            const SizedBox(height: 10),
            OutlinedButton(
              style: OutlinedButton.styleFrom(
                minimumSize: const Size.fromHeight(50),
                foregroundColor: AppColors.danger,
                side: const BorderSide(color: AppColors.danger),
              ),
              onPressed: _submitting ? null : () => _respond('no'),
              child: const Text('Hayır, Bilgilerde Sorun Var'),
            ),
            const SizedBox(height: 10),
            TextButton(
              onPressed: _submitting ? null : () => _respond('dont_know'),
              child: const Text('Tanımıyorum / Doğrulayamıyorum'),
            ),
          ],
        ),
      ),
    );
  }
}
