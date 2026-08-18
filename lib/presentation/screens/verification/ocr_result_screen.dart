import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../../data/models/verification_status.dart';
import '../../../providers/verification_provider.dart';
import '../../widgets/common_widgets.dart';
import 'email_otp_screen.dart';
import 'upload_card_screen.dart';
import 'verification_status_screen.dart';

class OcrResultScreen extends ConsumerStatefulWidget {
  const OcrResultScreen({super.key});

  @override
  ConsumerState<OcrResultScreen> createState() => _OcrResultScreenState();
}

class _OcrResultScreenState extends ConsumerState<OcrResultScreen> {
  bool _confirming = false;
  String? _error;

  Future<void> _confirm() async {
    setState(() {
      _confirming = true;
      _error = null;
    });
    try {
      final status = await ref.read(verificationRepositoryProvider).confirmOcrResult();
      if (!mounted) return;

      if (status.stage == VerificationStage.emailVerified ||
          status.stage == VerificationStage.titleChecked) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => const EmailOtpScreen()),
        );
      } else {
        // ünvan manuel incelemeye düştüyse doğrudan durum ekranına git
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => const VerificationStatusScreen()),
        );
      }
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _confirming = false);
    }
  }

  void _reupload() {
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const UploadCardScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    final resultAsync = ref.watch(verificationStatusProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Bilgi Doğrulama')),
      body: resultAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: ErrorBanner(message: friendlyErrorMessage(e)),
          ),
        ),
        data: (status) => Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Personel kartınızdan aşağıdaki bilgiler okundu. Bu bilgiler '
                'değiştirilemez — sadece kart yanlış okunduysa yeniden '
                'yükleyebilirsiniz.',
                style: TextStyle(fontSize: 13, color: Colors.black54, height: 1.5),
              ),
              const SizedBox(height: 20),
              if (_error != null) ErrorBanner(message: _error!),
              LockedInfoField(label: 'Ad Soyad', value: status.ocrFullName ?? '—'),
              LockedInfoField(label: 'Pozisyon', value: status.ocrPositionTitle ?? '—'),
              LockedInfoField(label: 'E-posta', value: status.ocrEmail ?? '—'),
              const Spacer(),
              PrimaryButton(
                label: 'Bilgiler Doğru, Devam Et',
                onPressed: _confirm,
                loading: _confirming,
              ),
              const SizedBox(height: 10),
              TextButton(
                onPressed: _confirming ? null : _reupload,
                child: const Text('Kart yanlış okundu, yeniden yükle'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
