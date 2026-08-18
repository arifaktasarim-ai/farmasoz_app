import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models/verification_status.dart';
import '../data/repositories/verification_repository.dart';

final verificationRepositoryProvider = Provider((ref) => VerificationRepository());

final verificationStatusProvider =
    FutureProvider.autoDispose<VerificationStatus>((ref) {
  return ref.watch(verificationRepositoryProvider).getStatus();
});

final pendingPeerRequestsProvider =
    FutureProvider.autoDispose<List<PeerVerificationRequest>>((ref) {
  return ref.watch(verificationRepositoryProvider).getPendingPeerRequests();
});
