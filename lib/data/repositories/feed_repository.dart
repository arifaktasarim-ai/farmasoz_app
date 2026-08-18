import 'dart:io';

import 'package:dio/dio.dart';

import '../../core/constants/api_constants.dart';
import '../../core/network/api_client.dart';
import '../models/post.dart';

class FeedRepository {
  final _dio = ApiClient.instance.dio;

  Future<List<Post>> getFeed({int page = 1, int pageSize = 20}) async {
    final response = await _dio.get(ApiConstants.feed, queryParameters: {
      'page': page,
      'pageSize': pageSize,
    });
    final list = response.data['items'] as List;
    return list.map((e) => Post.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<Post> createPost({
    required String content,
    required PostCategory category,
    File? media,
  }) async {
    final formData = FormData.fromMap({
      'content': content,
      'category': category.name,
      if (media != null) 'media': await MultipartFile.fromFile(media.path),
    });
    final response = await _dio.post(ApiConstants.posts, data: formData);
    return Post.fromJson(response.data as Map<String, dynamic>);
  }

  Future<Post> getPost(String id) async {
    final response = await _dio.get(ApiConstants.postById(id));
    return Post.fromJson(response.data as Map<String, dynamic>);
  }

  Future<void> like(String postId) async {
    await _dio.post(ApiConstants.likePost(postId));
  }

  Future<void> unlike(String postId) async {
    await _dio.delete(ApiConstants.likePost(postId));
  }

  Future<List<Comment>> getComments(String postId) async {
    final response = await _dio.get(ApiConstants.comments(postId));
    final list = response.data as List;
    return list.map((e) => Comment.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<Comment> addComment({required String postId, required String content}) async {
    final response = await _dio.post(
      ApiConstants.comments(postId),
      data: {'content': content},
    );
    return Comment.fromJson(response.data as Map<String, dynamic>);
  }

  Future<void> deleteComment(String commentId) async {
    await _dio.delete(ApiConstants.commentById(commentId));
  }

  Future<void> report({
    required String targetType, // 'post' | 'comment'
    required String targetId,
    required String reason,
  }) async {
    await _dio.post('/reports', data: {
      'targetType': targetType,
      'targetId': targetId,
      'reason': reason,
    });
  }
}
