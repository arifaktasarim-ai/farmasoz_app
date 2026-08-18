import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_theme.dart';
import '../../../data/models/verification_status.dart';
import '../../../core/network/api_client.dart';
import '../../../providers/auth_provider.dart';
import '../../../providers/verification_provider.dart';
import '../../widgets/common_widgets.dart';
import '../profile/create_profile_screen.dart';

/// Doğrulama sürecinin ara/son durumlarını gösteren tek ekran.
/// overrideStage verilirse (örn. splash'tan gelirken) doğrudan o durum gösterilir,
/// verilmezse backend'den güncel durum çekilir.
class VerificationStatusScreen extends ConsumerStatefulWidget {
  const VerificationStatusScreen({super.key, this.overrideStage});

  final VerificationStage? overrideStage;

  @override
  ConsumerState<VerificationStatusScreen> createState() =>
      _VerificationStatusScreenState();
}

class _VerificationStatusScreenState extends ConsumerState<VerificationStatusScreen> {
  Future<void> _refreshAndRoute() async {
    ref.invalidate(verificationStatusProvider);
    final status = await ref.read(verificationStatusProvider.future);
    if (!mounted) return;
    if (status.stage == VerificationStage.approved) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const CreateProfileScreen()),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (widget.overrideStage != null) {
      return _buildScaffold(_StatusContent(stage: widget.overrideStage!));
    }

    final statusAsync = ref.watch(verificationStatusProvider);

    return _buildScaffold(
      statusAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: ErrorBanner(message: friendlyErrorMessage(e)),
          ),
        ),
        data: (status) {
          if (status.stage == VerificationStage.approved) {
            WidgetsBinding.instance.addPostFrameCallback((_) {
              Navigator.of(context).pushReplacement(
                MaterialPageRoute(builder: (_) => const CreateProfileScreen()),
              );
            });
          }
          return _StatusContent(
            stage: status.stage,
            rejectionReason: status.rejectionReason,
            onRefresh: _refreshAndRoute,
          );
        },
      ),
    );
  }

  Widget _buildScaffold(Widget body) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Üyelik Durumu'),
        automaticallyImplyLeading: false,
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Çıkış yap',
            onPressed: () => ref.read(authStateProvider.notifier).logout(),
          ),
        ],
      ),
      body: body,
    );
  }
}

class _StatusContent extends StatelessWidget {
  const _StatusContent({required this.stage, this.rejectionReason, this.onRefresh});

  final VerificationStage stage;
  final String? rejectionReason;
  final VoidCallback? onRefresh;

  @override
  Widget build(BuildContext context) {
    final isRejected = stage == VerificationStage.rejected;
    final isPending = !isRejected && stage != VerificationStage.approved;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              isRejected
                  ? Icons.cancel_outlined
                  : Icons.hourglass_top_rounded,
              size: 56,
              color: isRejected ? AppColors.danger : AppColors.turquoise,
            ),
            const SizedBox(height: 20),
            Text(
              stage.title,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 10),
            Text(
              isRejected && rejectionReason != null && rejectionReason!.isNotEmpty
                  ? rejectionReason!
                  : stage.description,
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.grey.shade600, height: 1.5),
            ),
            const SizedBox(height: 28),
            if (isPending && onRefresh != null)
              OutlinedButton.icon(
                onPressed: onRefresh,
                icon: const Icon(Icons.refresh),
                label: const Text('Durumu Güncelle'),
              ),
          ],
        ),
      ),
    );
  }
}
