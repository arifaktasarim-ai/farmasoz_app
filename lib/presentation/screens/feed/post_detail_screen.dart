import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:timeago/timeago.dart' as timeago;

import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/post.dart';
import '../../../providers/feed_provider.dart';
import '../../widgets/common_widgets.dart';

class PostDetailScreen extends ConsumerStatefulWidget {
  const PostDetailScreen({super.key, required this.post});

  final Post post;

  @override
  ConsumerState<PostDetailScreen> createState() => _PostDetailScreenState();
}

class _PostDetailScreenState extends ConsumerState<PostDetailScreen> {
  final _commentController = TextEditingController();
  List<Comment>? _comments;
  bool _loadingComments = true;
  bool _sending = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadComments();
  }

  Future<void> _loadComments() async {
    setState(() => _loadingComments = true);
    try {
      final comments = await ref.read(feedRepositoryProvider).getComments(widget.post.id);
      setState(() => _comments = comments);
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _loadingComments = false);
    }
  }

  Future<void> _sendComment() async {
    final text = _commentController.text.trim();
    if (text.isEmpty) return;
    setState(() => _sending = true);
    try {
      final comment =
          await ref.read(feedRepositoryProvider).addComment(postId: widget.post.id, content: text);
      setState(() {
        _comments = [...(_comments ?? []), comment];
        _commentController.clear();
      });
      ref.read(feedProvider.notifier).incrementCommentCount(widget.post.id);
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final post = widget.post;
    return Scaffold(
      appBar: AppBar(title: const Text('Gönderi')),
      body: Column(
        children: [
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(post.authorDisplayName,
                    style: const TextStyle(fontWeight: FontWeight.w600)),
                Text(timeago.format(post.createdAt, locale: 'tr'),
                    style: TextStyle(fontSize: 12, color: Colors.grey.shade600)),
                const SizedBox(height: 12),
                Text(post.content, style: const TextStyle(fontSize: 15, height: 1.5)),
                const Divider(height: 32),
                if (_error != null) ErrorBanner(message: _error!),
                Text('Yorumlar', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 12),
                if (_loadingComments)
                  const Center(child: CircularProgressIndicator())
                else if ((_comments ?? []).isEmpty)
                  Text('Henüz yorum yok.', style: TextStyle(color: Colors.grey.shade600))
                else
                  for (final c in _comments!) _CommentTile(comment: c),
              ],
            ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _commentController,
                      decoration: const InputDecoration(hintText: 'Yorum yaz...'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    onPressed: _sending ? null : _sendComment,
                    icon: const Icon(Icons.send, color: AppColors.turquoise),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _CommentTile extends StatelessWidget {
  const _CommentTile({required this.comment});

  final Comment comment;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(comment.authorDisplayName,
                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
              const SizedBox(width: 6),
              Text(timeago.format(comment.createdAt, locale: 'tr'),
                  style: TextStyle(fontSize: 11, color: Colors.grey.shade500)),
            ],
          ),
          const SizedBox(height: 4),
          Text(comment.content, style: const TextStyle(fontSize: 14)),
        ],
      ),
    );
  }
}
