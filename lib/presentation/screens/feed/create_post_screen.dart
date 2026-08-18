import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/post.dart';
import '../../../providers/feed_provider.dart';
import '../../widgets/common_widgets.dart';

class CreatePostScreen extends ConsumerStatefulWidget {
  const CreatePostScreen({super.key});

  @override
  ConsumerState<CreatePostScreen> createState() => _CreatePostScreenState();
}

class _CreatePostScreenState extends ConsumerState<CreatePostScreen> {
  final _contentController = TextEditingController();
  PostCategory _category = PostCategory.diger;
  File? _media;
  bool _posting = false;
  String? _error;

  Future<void> _pickMedia() async {
    final picked = await ImagePicker().pickImage(source: ImageSource.gallery, imageQuality: 85);
    if (picked != null) setState(() => _media = File(picked.path));
  }

  Future<void> _submit() async {
    if (_contentController.text.trim().isEmpty) {
      setState(() => _error = 'Gönderi içeriği boş olamaz.');
      return;
    }
    setState(() {
      _posting = true;
      _error = null;
    });
    try {
      final post = await ref.read(feedRepositoryProvider).createPost(
            content: _contentController.text.trim(),
            category: _category,
            media: _media,
          );
      if (mounted) Navigator.of(context).pop(post);
    } catch (e) {
      setState(() => _error = friendlyErrorMessage(e));
    } finally {
      if (mounted) setState(() => _posting = false);
    }
  }

  @override
  void dispose() {
    _contentController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Yeni Gönderi'),
        actions: [
          TextButton(
            onPressed: _posting ? null : _submit,
            child: _posting
                ? const SizedBox(
                    width: 18, height: 18,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Text('Paylaş', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              margin: const EdgeInsets.only(bottom: 14),
              decoration: BoxDecoration(
                color: AppColors.warning.withOpacity(0.1),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Text(
                'Şirketinize, çalışma arkadaşlarınıza veya üçüncü kişilere ait '
                'gizli/kişisel bilgileri paylaşmayın.',
                style: TextStyle(fontSize: 12),
              ),
            ),
            if (_error != null) ErrorBanner(message: _error!),
            DropdownButtonFormField<PostCategory>(
              initialValue: _category,
              decoration: const InputDecoration(labelText: 'Kategori'),
              items: PostCategory.values
                  .map((c) => DropdownMenuItem(value: c, child: Text(c.label)))
                  .toList(),
              onChanged: (v) => setState(() => _category = v ?? _category),
            ),
            const SizedBox(height: 14),
            TextField(
              controller: _contentController,
              maxLines: 8,
              decoration: const InputDecoration(
                hintText: 'Sektörle ilgili düşüncelerini paylaş...',
                alignLabelWithHint: true,
              ),
            ),
            const SizedBox(height: 14),
            if (_media != null)
              ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: Image.file(_media!, height: 160, fit: BoxFit.cover),
              ),
            const SizedBox(height: 10),
            OutlinedButton.icon(
              onPressed: _pickMedia,
              icon: const Icon(Icons.image_outlined),
              label: Text(_media == null ? 'Görsel Ekle' : 'Görseli Değiştir'),
            ),
          ],
        ),
      ),
    );
  }
}
