import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../../providers/auth_provider.dart';
import '../../widgets/common_widgets.dart';
import '../legal/privacy_notice_screen.dart';
import '../legal/terms_screen.dart';
import '../verification/upload_card_screen.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _fullNameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _acceptedTerms = false;
  bool _loading = false;
  String? _error;

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (!_acceptedTerms) {
      setState(() => _error = 'Devam etmek için kullanım koşullarını kabul etmelisiniz.');
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      await ref.read(authRepositoryProvider).register(
            fullName: _fullNameController.text.trim(),
            email: _emailController.text.trim(),
            phoneNumber: _phoneController.text.trim(),
            password: _passwordController.text,
          );
      // Kayıt sonrası backend genelde otomatik login yapmaz;
      // kullanıcıyı doğrudan personel kartı yükleme akışına yönlendiriyoruz.
      await ref.read(authStateProvider.notifier).login(
            email: _emailController.text.trim(),
            password: _passwordController.text,
          );

      if (!mounted) return;
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => const UploadCardScreen()),
        (route) => false,
      );
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _fullNameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Üye Ol')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            const Text(
              'FarmaSöz yalnızca ilaç sektöründe çalışan doğrulanmış çalışanlara '
              'açıktır. Bir sonraki adımda personel kartınızı yükleyeceksiniz.',
              style: TextStyle(fontSize: 13, color: Colors.black54, height: 1.4),
            ),
            const SizedBox(height: 20),
            if (_error != null) ErrorBanner(message: _error!),
            TextFormField(
              controller: _fullNameController,
              decoration: const InputDecoration(labelText: 'Ad Soyad'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Ad soyad gerekli' : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _emailController,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(labelText: 'Kurumsal e-posta'),
              validator: (v) =>
                  (v == null || !v.contains('@')) ? 'Geçerli bir e-posta girin' : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _phoneController,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Telefon numarası'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Telefon gerekli' : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _passwordController,
              obscureText: true,
              decoration: const InputDecoration(labelText: 'Şifre'),
              validator: (v) =>
                  (v == null || v.length < 8) ? 'Şifre en az 8 karakter olmalı' : null,
            ),
            const SizedBox(height: 12),
            CheckboxListTile(
              value: _acceptedTerms,
              onChanged: (v) => setState(() => _acceptedTerms = v ?? false),
              controlAffinity: ListTileControlAffinity.leading,
              contentPadding: EdgeInsets.zero,
              title: Wrap(
                children: [
                  const Text('Okudum, kabul ediyorum: '),
                  GestureDetector(
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const TermsScreen()),
                    ),
                    child: const Text('Kullanım Koşulları',
                        style: TextStyle(
                            decoration: TextDecoration.underline,
                            fontWeight: FontWeight.w600)),
                  ),
                  const Text(' ve '),
                  GestureDetector(
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => const PrivacyNoticeScreen()),
                    ),
                    child: const Text('Aydınlatma Metni',
                        style: TextStyle(
                            decoration: TextDecoration.underline,
                            fontWeight: FontWeight.w600)),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            PrimaryButton(label: 'Devam Et', onPressed: _submit, loading: _loading),
          ],
        ),
      ),
    );
  }
}
