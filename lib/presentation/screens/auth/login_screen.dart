import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_client.dart';
import '../../../data/models/user.dart';
import '../../../providers/auth_provider.dart';
import '../../widgets/common_widgets.dart';
import '../home/home_shell.dart';
import '../profile/create_profile_screen.dart';
import '../verification/verification_status_screen.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _loading = false;
  String? _error;

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      await ref.read(authStateProvider.notifier).login(
            email: _emailController.text.trim(),
            password: _passwordController.text,
          );

      final user = ref.read(authStateProvider).user!;
      if (!mounted) return;

      if (user.status == UserStatus.approved) {
        final target = user.hasProfile ? const HomeShell() : const CreateProfileScreen();
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (_) => target),
          (route) => false,
        );
      } else {
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (_) => const VerificationStatusScreen()),
          (route) => false,
        );
      }
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Giriş Yap')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            if (_error != null) ErrorBanner(message: _error!),
            TextFormField(
              controller: _emailController,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(labelText: 'Kurumsal e-posta'),
              validator: (v) => (v == null || !v.contains('@')) ? 'Geçerli bir e-posta girin' : null,
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _passwordController,
              obscureText: true,
              decoration: const InputDecoration(labelText: 'Şifre'),
              validator: (v) => (v == null || v.isEmpty) ? 'Şifre gerekli' : null,
            ),
            const SizedBox(height: 24),
            PrimaryButton(label: 'Giriş Yap', onPressed: _submit, loading: _loading),
          ],
        ),
      ),
    );
  }
}
