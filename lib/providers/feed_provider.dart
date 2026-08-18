import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/models/post.dart';
import '../data/repositories/feed_repository.dart';

final feedRepositoryProvider = Provider((ref) => FeedRepository());

final feedProvider = StateNotifierProvider<FeedNotifier, AsyncValue<List<Post>>>((ref) {
  return FeedNotifier(ref.watch(feedRepositoryProvider));
});

class FeedNotifier extends StateNotifier<AsyncValue<List<Post>>> {
  FeedNotifier(this._repository) : super(const AsyncValue.loading()) {
    refresh();
  }

  final FeedRepository _repository;
  int _page = 1;
  bool _hasMore = true;

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    _page = 1;
    _hasMore = true;
    try {
      final posts = await _repository.getFeed(page: _page);
      state = AsyncValue.data(posts);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> loadMore() async {
    final current = state.value;
    if (current == null || !_hasMore) return;
    try {
      _page++;
      final more = await _repository.getFeed(page: _page);
      if (more.isEmpty) {
        _hasMore = false;
        return;
      }
      state = AsyncValue.data([...current, ...more]);
    } catch (_) {
      _page--; // başarısız olursa sayfayı geri al
    }
  }

  Future<void> toggleLike(Post post) async {
    final current = state.value;
    if (current == null) return;

    final updated = post.copyWith(
      likedByMe: !post.likedByMe,
      likeCount: post.likedByMe ? post.likeCount - 1 : post.likeCount + 1,
    );
    state = AsyncValue.data([
      for (final p in current) if (p.id == post.id) updated else p,
    ]);

    try {
      if (updated.likedByMe) {
        await _repository.like(post.id);
      } else {
        await _repository.unlike(post.id);
      }
    } catch (_) {
      // hata olursa eski haline geri al
      state = AsyncValue.data([
        for (final p in current) if (p.id == post.id) post else p,
      ]);
    }
  }

  Future<void> addNewPost(Post post) async {
    final current = state.value ?? [];
    state = AsyncValue.data([post, ...current]);
  }

  void incrementCommentCount(String postId) {
    final current = state.value;
    if (current == null) return;
    state = AsyncValue.data([
      for (final p in current)
        if (p.id == postId) p.copyWith(commentCount: p.commentCount + 1) else p,
    ]);
  }
}
