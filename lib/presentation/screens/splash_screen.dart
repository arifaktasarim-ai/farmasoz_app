import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/app_theme.dart';
import '../../data/models/user.dart';
import '../../data/models/verification_status.dart';
import '../../providers/auth_provider.dart';
import '../../providers/verification_provider.dart';
import 'auth/welcome_screen.dart';
import 'home/home_shell.dart';
import 'profile/create_profile_screen.dart';
import 'verification/verification_status_screen.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  @override
  void initState() {
    super.initState();
    // authStateProvider zaten bootstrap sırasında oturumu kontrol ediyor;
    // burada sadece sonucu dinleyip yönlendiriyoruz.
    WidgetsBinding.instance.addPostFrameCallback((_) => _checkAndRoute());
  }

  Future<void> _checkAndRoute() async {
    // authStateProvider'ın ilk (unknown) durumdan çıkmasını bekle
    while (mounted && ref.read(authStateProvider).status == AuthStatus.unknown) {
      await Future.delayed(const Duration(milliseconds: 150));
    }
    if (!mounted) return;

    final authState = ref.read(authStateProvider);

    if (authState.status == AuthStatus.unauthenticated) {
      _replace(const WelcomeScreen());
      return;
    }

    final user = authState.user!;
    switch (user.status) {
      case UserStatus.approved:
        if (user.hasProfile) {
          _replace(const HomeShell());
        } else {
          _replace(const CreateProfileScreen());
        }
        break;
      case UserStatus.rejected:
        _replace(const VerificationStatusScreen(
          overrideStage: VerificationStage.rejected,
        ));
        break;
      default:
        _replace(const VerificationStatusScreen());
    }
  }

  void _replace(Widget screen) {
    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => screen));
  }

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: AppColors.navy,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.forum_outlined, color: AppColors.turquoise, size: 56),
            SizedBox(height: 16),
            Text(
              'FarmaSöz',
              style: TextStyle(
                color: Colors.white,
                fontSize: 26,
                fontWeight: FontWeight.bold,
              ),
            ),
            SizedBox(height: 6),
            Text(
              'İlaç sektörünün sesi.',
              style: TextStyle(color: Colors.white70, fontSize: 13),
            ),
            SizedBox(height: 32),
            CircularProgressIndicator(color: AppColors.turquoise),
          ],
        ),
      ),
    );
  }
}
