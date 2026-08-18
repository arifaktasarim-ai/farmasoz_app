import 'package:flutter/material.dart';

class PrivacyNoticeScreen extends StatelessWidget {
  const PrivacyNoticeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Aydınlatma Metni')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: const [
          _NoticeBanner(),
          SizedBox(height: 16),
          _Section(
            title: 'Veri Sorumlusu',
            body: 'FarmaSöz, 6698 sayılı KVKK kapsamında veri sorumlusu sıfatıyla '
                'kişisel verilerinizi işlemektedir.',
          ),
          _Section(
            title: 'İşlenen Kişisel Veriler',
            body: 'Ad soyad, kurumsal e-posta, telefon numarası, personel kartı '
                'görseli, pozisyon/unvan bilgisi ve platform kullanımına ilişkin '
                'içerik verileri.',
          ),
          _Section(
            title: 'İşleme Amacı',
            body: 'Kimlik ve çalışanlık doğrulaması yapmak, platformun yalnızca '
                'doğrulanmış sektör çalışanlarına açık kalmasını sağlamak, '
                'hizmetin sunulması ve güvenliğinin temini.',
          ),
          _Section(
            title: 'Saklama Süresi',
            body: 'Personel kartı görseli, doğrulama tamamlandıktan sonra '
                'silinir ya da şifreli/erişimi sınırlı biçimde, belirlenmiş bir '
                'süreyle saklanır. Diğer veriler hesap aktif olduğu sürece saklanır.',
          ),
          _Section(
            title: 'Haklarınız',
            body: 'KVKK md. 11 kapsamında kişisel verilerinize erişme, düzeltme, '
                'silme talep etme ve işlemeye itiraz etme haklarına sahipsiniz. '
                'Talepleriniz için Profil > Ayarlar > Veri Talebi bölümünü '
                'kullanabilirsiniz.',
          ),
        ],
      ),
    );
  }
}

class _NoticeBanner extends StatelessWidget {
  const _NoticeBanner();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.amber.shade50,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: Colors.amber.shade200),
      ),
      child: const Text(
        'Bu metin bir taslaktır ve hukuki tavsiye niteliği taşımaz. '
        'Yayına almadan önce bir hukuk uzmanı tarafından gözden geçirilmesi '
        'önerilir.',
        style: TextStyle(fontSize: 12, color: Colors.black87),
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.title, required this.body});

  final String title;
  final String body;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
          const SizedBox(height: 6),
          Text(body, style: const TextStyle(fontSize: 13, height: 1.5, color: Colors.black87)),
        ],
      ),
    );
  }
}
