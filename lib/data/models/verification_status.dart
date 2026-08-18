enum VerificationStage {
  cardUploaded,
  ocrDone,
  emailVerified,
  titleChecked,
  peerPending,
  peerDone,
  adminReview,
  approved,
  rejected,
}

VerificationStage stageFromString(String value) {
  switch (value) {
    case 'card_uploaded':
      return VerificationStage.cardUploaded;
    case 'ocr_done':
      return VerificationStage.ocrDone;
    case 'email_verified':
      return VerificationStage.emailVerified;
    case 'title_checked':
      return VerificationStage.titleChecked;
    case 'peer_pending':
      return VerificationStage.peerPending;
    case 'peer_done':
      return VerificationStage.peerDone;
    case 'admin_review':
      return VerificationStage.adminReview;
    case 'approved':
      return VerificationStage.approved;
    case 'rejected':
      return VerificationStage.rejected;
    default:
      return VerificationStage.cardUploaded;
  }
}

/// Mimari dokümanı madde 34'teki hata/durum mesajlarıyla birebir uyumlu.
extension VerificationStageMessage on VerificationStage {
  String get title {
    switch (this) {
      case VerificationStage.cardUploaded:
        return 'Personel kartınız inceleniyor';
      case VerificationStage.ocrDone:
        return 'Bilgileriniz okundu';
      case VerificationStage.emailVerified:
        return 'E-posta doğrulandı';
      case VerificationStage.titleChecked:
        return 'Pozisyon kontrolü tamamlandı';
      case VerificationStage.peerPending:
        return 'Çalışan doğrulaması bekleniyor';
      case VerificationStage.peerDone:
        return 'Çalışan doğrulaması tamamlandı';
      case VerificationStage.adminReview:
        return 'Başvurunuz manuel incelemede';
      case VerificationStage.approved:
        return 'Üyeliğiniz onaylandı';
      case VerificationStage.rejected:
        return 'Üyelik başvurunuz reddedildi';
    }
  }

  String get description {
    switch (this) {
      case VerificationStage.cardUploaded:
        return 'Personel kartınızdaki bilgiler okunuyor, bu birkaç saniye sürebilir.';
      case VerificationStage.ocrDone:
        return 'Kart üzerindeki bilgileri kontrol edip devam edebilirsiniz.';
      case VerificationStage.emailVerified:
        return 'Kurumsal e-posta adresiniz doğrulandı.';
      case VerificationStage.titleChecked:
        return 'Pozisyonunuz değerlendirildi, doğrulama sürecine devam ediliyor.';
      case VerificationStage.peerPending:
        return 'Aynı firmadan doğrulanmış birkaç çalışana sizi tanıyıp tanımadıkları soruldu. '
            'Sonuçlar geldiğinde bildirim alacaksınız.';
      case VerificationStage.peerDone:
        return 'Çalışan doğrulaması tamamlandı, başvurunuz son kontrolden geçiyor.';
      case VerificationStage.adminReview:
        return 'Başvurunuz ekibimiz tarafından manuel olarak inceleniyor. '
            'Bu süreç biraz zaman alabilir.';
      case VerificationStage.approved:
        return 'Artık FarmaSöz\'ü kullanmaya başlayabilirsiniz.';
      case VerificationStage.rejected:
        return 'Başvurunuz uygun bulunmadı.';
    }
  }
}

class VerificationStatus {
  final String id;
  final VerificationStage stage;
  final String? rejectionReason;

  // OCR ile okunan, kilitli bilgiler
  final String? ocrFullName;
  final String? ocrEmail;
  final String? ocrPositionTitle;

  // Kamerayla çekilen doğrulama fotoğrafı (galeriden yükleme YOK — madde: canlılık/kimlik doğrulama)
  final String? selfiePhotoUrl;

  const VerificationStatus({
    required this.id,
    required this.stage,
    this.rejectionReason,
    this.ocrFullName,
    this.ocrEmail,
    this.ocrPositionTitle,
    this.selfiePhotoUrl,
  });

  factory VerificationStatus.fromJson(Map<String, dynamic> json) {
    return VerificationStatus(
      id: json['id'] as String,
      stage: stageFromString(json['verificationStage'] as String? ?? 'card_uploaded'),
      rejectionReason: json['rejectionReason'] as String?,
      ocrFullName: json['fullNameOcr'] as String?,
      ocrEmail: json['emailOcr'] as String?,
      ocrPositionTitle: json['positionTitleOcr'] as String?,
      selfiePhotoUrl: json['selfiePhotoUrl'] as String?,
    );
  }
}

/// Peer doğrulama isteği - başka bir kullanıcıyı doğrulaması istenen kişiye gösterilir.
/// Kişiyi görsel olarak tanıyabilmesi için, kayıt sırasında kamerayla çekilen
/// doğrulama fotoğrafı da bu istekle birlikte gönderilir.
class PeerVerificationRequest {
  final String verificationId;
  final String maskedFullName;
  final String maskedPositionTitle;
  final String maskedEmail;
  final String? selfiePhotoUrl;

  const PeerVerificationRequest({
    required this.verificationId,
    required this.maskedFullName,
    required this.maskedPositionTitle,
    required this.maskedEmail,
    this.selfiePhotoUrl,
  });

  factory PeerVerificationRequest.fromJson(Map<String, dynamic> json) {
    return PeerVerificationRequest(
      verificationId: json['verificationId'] as String,
      maskedFullName: json['fullName'] as String,
      maskedPositionTitle: json['positionTitle'] as String,
      maskedEmail: json['maskedEmail'] as String,
      selfiePhotoUrl: json['selfiePhotoUrl'] as String?,
    );
  }
}
