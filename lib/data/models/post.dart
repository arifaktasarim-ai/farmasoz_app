enum PostCategory {
  uretim,
  kaliteQc,
  qa,
  arge,
  ruhsatlandirma,
  farmakovijilans,
  medikal,
  satis,
  pazarlama,
  depoLojistik,
  ik,
  kariyer,
  maasYanHaklar,
  sektorHaberleri,
  mevzuat,
  diger,
}

extension PostCategoryLabel on PostCategory {
  String get label {
    switch (this) {
      case PostCategory.uretim:
        return 'Üretim';
      case PostCategory.kaliteQc:
        return 'Kalite / QC';
      case PostCategory.qa:
        return 'QA';
      case PostCategory.arge:
        return 'Ar-Ge';
      case PostCategory.ruhsatlandirma:
        return 'Ruhsatlandırma';
      case PostCategory.farmakovijilans:
        return 'Farmakovijilans';
      case PostCategory.medikal:
        return 'Medikal';
      case PostCategory.satis:
        return 'Satış';
      case PostCategory.pazarlama:
        return 'Pazarlama';
      case PostCategory.depoLojistik:
        return 'Depo / Lojistik';
      case PostCategory.ik:
        return 'İnsan Kaynakları';
      case PostCategory.kariyer:
        return 'Kariyer';
      case PostCategory.maasYanHaklar:
        return 'Maaş / Yan Haklar';
      case PostCategory.sektorHaberleri:
        return 'Sektör Haberleri';
      case PostCategory.mevzuat:
        return 'Mevzuat';
      case PostCategory.diger:
        return 'Diğer';
    }
  }

  static PostCategory fromApiValue(String value) {
    return PostCategory.values.firstWhere(
      (e) => e.name == value,
      orElse: () => PostCategory.diger,
    );
  }
}

class Post {
  final String id;
  final String authorId;
  final String authorDisplayName;
  final String? authorAvatarUrl;
  final bool authorVerified;
  final PostCategory category;
  final String content;
  final String? mediaUrl;
  final bool isNews;
  final String? newsSourceName;
  final String? newsSourceUrl;
  final int likeCount;
  final int commentCount;
  final bool likedByMe;
  final DateTime createdAt;

  const Post({
    required this.id,
    required this.authorId,
    required this.authorDisplayName,
    this.authorAvatarUrl,
    required this.authorVerified,
    required this.category,
    required this.content,
    this.mediaUrl,
    this.isNews = false,
    this.newsSourceName,
    this.newsSourceUrl,
    required this.likeCount,
    required this.commentCount,
    required this.likedByMe,
    required this.createdAt,
  });

  Post copyWith({int? likeCount, bool? likedByMe, int? commentCount}) {
    return Post(
      id: id,
      authorId: authorId,
      authorDisplayName: authorDisplayName,
      authorAvatarUrl: authorAvatarUrl,
      authorVerified: authorVerified,
      category: category,
      content: content,
      mediaUrl: mediaUrl,
      isNews: isNews,
      newsSourceName: newsSourceName,
      newsSourceUrl: newsSourceUrl,
      likeCount: likeCount ?? this.likeCount,
      commentCount: commentCount ?? this.commentCount,
      likedByMe: likedByMe ?? this.likedByMe,
      createdAt: createdAt,
    );
  }

  factory Post.fromJson(Map<String, dynamic> json) {
    return Post(
      id: json['id'] as String,
      authorId: json['authorId'] as String,
      authorDisplayName: json['authorDisplayName'] as String? ?? 'FarmaSöz Üyesi',
      authorAvatarUrl: json['authorAvatarUrl'] as String?,
      authorVerified: json['authorVerified'] as bool? ?? true,
      category: PostCategoryLabel.fromApiValue(json['category'] as String? ?? 'diger'),
      content: json['content'] as String? ?? '',
      mediaUrl: json['mediaUrl'] as String?,
      isNews: json['isNews'] as bool? ?? false,
      newsSourceName: json['newsSourceName'] as String?,
      newsSourceUrl: json['newsSourceUrl'] as String?,
      likeCount: json['likeCount'] as int? ?? 0,
      commentCount: json['commentCount'] as int? ?? 0,
      likedByMe: json['likedByMe'] as bool? ?? false,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }
}

class Comment {
  final String id;
  final String postId;
  final String authorDisplayName;
  final String? authorAvatarUrl;
  final String content;
  final DateTime createdAt;

  const Comment({
    required this.id,
    required this.postId,
    required this.authorDisplayName,
    this.authorAvatarUrl,
    required this.content,
    required this.createdAt,
  });

  factory Comment.fromJson(Map<String, dynamic> json) {
    return Comment(
      id: json['id'] as String,
      postId: json['postId'] as String,
      authorDisplayName: json['authorDisplayName'] as String? ?? 'FarmaSöz Üyesi',
      authorAvatarUrl: json['authorAvatarUrl'] as String?,
      content: json['content'] as String? ?? '',
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }
}
