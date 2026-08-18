import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pin_code_fields/pin_code_fields.dart';

import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../providers/verification_provider.dart';
import '../../widgets/common_widgets.dart';
import 'verification_status_screen.dart';

class EmailOtpScreen extends ConsumerStatefulWidget {
  const EmailOtpScreen({super.key});

  @override
  ConsumerState<EmailOtpScreen> createState() => _EmailOtpScreenState();
}

class _EmailOtpScreenState extends ConsumerState<EmailOtpScreen> {
  final _codeController = TextEditingController();
  bool _verifying = false;
  bool _sending = false;
  String? _error;
  int _secondsLeft = 60;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _sendCode(initial: true);
  }

  void _startCountdown() {
    _timer?.cancel();
    setState(() => _secondsLeft = 60);
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (_secondsLeft <= 1) {
        t.cancel();
        setState(() => _secondsLeft = 0);
      } else {
        setState(() => _secondsLeft--);
      }
    });
  }

  Future<void> _sendCode({bool initial = false}) async {
    setState(() {
      _sending = true;
      _error = null;
    });
    try {
      await ref.read(verificationRepositoryProvider).sendOtp();
      _startCountdown();
    } catch (e) {
      if (!initial) setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _verify() async {
    if (_codeController.text.length != 6) return;
    setState(() {
      _verifying = true;
      _error = null;
    });
    try {
      await ref.read(verificationRepositoryProvider).verifyOtp(_codeController.text);
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const VerificationStatusScreen()),
      );
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _verifying = false);
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    _codeController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('E-posta Doğrulama')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Kurumsal e-posta adresinize gönderdiğimiz 6 haneli doğrulama '
              'kodunu girin.',
              style: TextStyle(fontSize: 13, color: Colors.black54, height: 1.5),
            ),
            const SizedBox(height: 24),
            if (_error != null) ErrorBanner(message: _error!),
            PinCodeTextField(
              appContext: context,
              length: 6,
              controller: _codeController,
              keyboardType: TextInputType.number,
              animationType: AnimationType.fade,
              pinTheme: PinTheme(
                shape: PinCodeFieldShape.box,
                borderRadius: BorderRadius.circular(10),
                fieldHeight: 50,
                fieldWidth: 42,
                activeColor: AppColors.turquoise,
                selectedColor: AppColors.turquoise,
                inactiveColor: Colors.grey.shade300,
              ),
              onChanged: (_) {},
              onCompleted: (_) => _verify(),
            ),
            const SizedBox(height: 20),
            Center(
              child: _secondsLeft > 0
                  ? Text('Yeni kod: 0:${_secondsLeft.toString().padLeft(2, '0')}',
                      style: TextStyle(color: Colors.grey.shade600))
                  : TextButton(
                      onPressed: _sending ? null : _sendCode,
                      child: const Text('Kodu tekrar gönder'),
                    ),
            ),
            const Spacer(),
            PrimaryButton(
              label: 'Doğrula',
              onPressed: _codeController.text.length == 6 ? _verify : null,
              loading: _verifying,
            ),
          ],
        ),
      ),
    );
  }
}
