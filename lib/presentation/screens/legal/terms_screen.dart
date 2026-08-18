import 'package:flutter/material.dart';

class TermsScreen extends StatelessWidget {
  const TermsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Kullanım Koşulları')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: const [
          _NoticeBanner(),
          SizedBox(height: 16),
          _Section(
            title: '1. Platformun Amacı',
            body:
                'FarmaSöz, yalnızca ilaç sektöründe çalışan ve doğrulanmış '
                'beyaz/mavi yakalı çalışanların kullanabileceği kapalı bir '
                'sosyal haber ve iletişim platformudur.',
          ),
          _Section(
            title: '2. Üyelik Kriterleri',
            body:
                'Platform yalnızca ilaç sektöründe çalışan, yönetici olmayan '
                'çalışanlara açıktır. Üyelik başvurusu personel kartı, '
                'kurumsal e-posta doğrulaması ve gerekli durumlarda çalışan '
                'doğrulaması ile değerlendirilir.',
          ),
          _Section(
            title: '3. Kullanıcı Sorumlulukları',
            body:
                'Kullanıcılar; şirketlerine, çalışma arkadaşlarına veya üçüncü '
                'kişilere ait gizli/kişisel bilgileri, ticari sırları, hasta '
                'veya reçete bilgilerini paylaşamaz. Hakaret, taciz, iftira ve '
                'nefret söylemi içeren içerikler yasaktır.',
          ),
          _Section(
            title: '4. İçerik Denetimi',
            body:
                'Platform, kullanıcı bildirimleri ve moderasyon süreçleri ile '
                'uygunsuz içerikleri kaldırma hakkını saklı tutar.',
          ),
          _Section(
            title: '5. Hesap Askıya Alma',
            body:
                'Kural ihlali, sahte doğrulama girişimi veya kötüye kullanım '
                'tespit edilen hesaplar askıya alınabilir veya kalıcı olarak '
                'kapatılabilir.',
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
