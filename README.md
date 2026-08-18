# FarmaSöz Backend — Faz 1 + Faz 2 + Faz 3

NestJS + PostgreSQL (Prisma) + JWT tabanlı backend.

**Faz 1 (Database + Auth):** kayıt, giriş, token yenileme, profil.

**Faz 2 (Doğrulama zinciri):** personel kartı + OCR, selfie, ünvan
sınıflandırma, e-posta OTP, peer doğrulama, minimal admin onayı.

**Faz 3 (bu adımda eklendi) — Akış / Gönderi / Yorum / Beğeni:**
- `GET /feed` — kullanıcı gönderileri ile haberleri (madde 14: DB'de ayrı,
  API'de birleşik) zaman sırasına göre karıştırıp sayfalı döner
- `POST /posts` — gönderi oluşturma (görsel destekli, `multipart/form-data`)
- `GET /posts/:id`, `DELETE /posts/:id`
- `POST/DELETE /posts/:id/like` — beğeni (idempotent, bildirim tetikler)
- `GET/POST /posts/:postId/comments`, `DELETE /comments/:id`
- `POST /reports` — gönderi/yorum şikayeti (madde 26, moderasyon kuyruğu
  admin panelinde Faz sonrasında değerlendirilecek)
- Gönderi görselleri `/media/*` altında public servis edilir (personel kartı
  gibi hassas belgelerin aksine, bunlar zaten paylaşım amaçlı yüklendi)

---

## Önemli mimari notlar / MVP basitleştirmeleri

Bu fazda üretim-kalitesinde altyapı yerine, **çalışan ve doğru bir MVP**
önceliklendirildi. Aşağıdaki noktalar bilinçli basitleştirmelerdir — ölçeklenme
ihtiyacı doğduğunda değiştirilmesi kolay olacak şekilde soyutlandılar:

| Konu | MVP'de nasıl | Neden / ne zaman değiştirilmeli |
|---|---|---|
| Dosya depolama | Yerel disk (`UPLOAD_DIR`), private endpoint üzerinden servis edilir | Tek sunucu ötesine ölçeklendiğinde S3/MinIO'ya geçin — `LocalStorageService` arayüzü aynı kalacak şekilde tasarlandı |
| OCR | `OCR_PROVIDER=mock` varsayılan (sahte veri döner) | Gerçek kart okumak için `OCR_PROVIDER=google-vision` + `GOOGLE_VISION_KEY_FILE` ayarlayın. Kartlarınızın gerçek formatını görünce `google-vision-ocr.provider.ts`'teki `parseFields` mantığını güncellemeniz gerekecek |
| OTP saklama | DB'de bcrypt-hash + expiry (Redis değil) | Tek sunuculu MVP için yeterli; yüksek trafik/çoklu sunucu olduğunda Redis'e taşınabilir |
| E-posta gönderimi | SMTP ayarlanmazsa kod konsola loglanır | Production'a çıkmadan önce `SMTP_HOST` vb. mutlaka doldurulmalı |
| Admin paneli | Sadece API endpoint'leri var, web arayüzü yok | Faz 6'da ayrı bir Next.js uygulaması olarak inşa edilecek |

---

## Kurulum

### 1. PostgreSQL'i hazırla

```sql
CREATE DATABASE farmasoz;
CREATE USER farmasoz WITH PASSWORD 'farmasoz';
GRANT ALL PRIVILEGES ON DATABASE farmasoz TO farmasoz;
```

veya Docker:
```bash
docker run --name farmasoz-postgres -e POSTGRES_USER=farmasoz \
  -e POSTGRES_PASSWORD=farmasoz -e POSTGRES_DB=farmasoz \
  -p 5432:5432 -d postgres:16
```

### 2. Ortam değişkenleri

```bash
cp .env.example .env
```

`JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`'ı değiştirin
(`openssl rand -hex 32` ile üretebilirsiniz). Geliştirme aşamasında
`OCR_PROVIDER=mock` ve boş `SMTP_HOST` ile bırakabilirsiniz — OTP kodları
konsola loglanır.

### 3. Kur, üret, migrate et

```bash
npm install
npx prisma generate
npx prisma migrate dev --name add_verification
npm run prisma:seed   # job_titles tablosunu madde 3-4'teki listelerle doldurur
```

### 4. Başlat

```bash
npm run start:dev
```

---

## Uçtan uca test akışı (curl)

```bash
# 1. Kayıt + giriş
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" \
  -d '{"fullName":"Arif Aktaş","email":"arif@firma.com.tr","password":"sifre1234"}'
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" \
  -d '{"email":"arif@firma.com.tr","password":"sifre1234"}'
# -> accessToken'ı kopyala, aşağıda TOKEN yerine kullan

# 2. Personel kartı yükle (mock OCR sabit bir sonuç döner)
curl -X POST http://localhost:3000/verification/upload-document \
  -H "Authorization: Bearer TOKEN" -F "document=@/path/to/kart.jpg"

# 3. Selfie yükle
curl -X POST http://localhost:3000/verification/upload-selfie \
  -H "Authorization: Bearer TOKEN" -F "selfie=@/path/to/selfie.jpg"

# 4. OCR sonucunu onayla (ünvan sınıflandırması burada çalışır)
curl -X POST http://localhost:3000/verification/confirm-or-reupload \
  -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d '{"action":"confirm"}'

# 5. OTP gönder (kod konsola loglanır, SMTP yoksa)
curl -X POST http://localhost:3000/verification/send-otp -H "Authorization: Bearer TOKEN"

# 6. OTP doğrula (konsoldaki kodu kullan)
curl -X POST http://localhost:3000/verification/verify-otp \
  -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d '{"code":"123456"}'

# 7. Durumu kontrol et
curl http://localhost:3000/verification/status -H "Authorization: Bearer TOKEN"
```

İlk kullanıcıda henüz aynı firmadan 5 doğrulanmış çalışan olmayacağı için
(madde 10) doğrudan `admin_review` durumuna düşer. Bu durumda bir admin
kullanıcısıyla onaylaman gerekir:

```bash
# Bir kullanıcıyı elle admin yap (Prisma Studio veya psql ile):
# UPDATE users SET role = 'admin' WHERE email = 'admin@farmasoz.com';
# INSERT INTO admin_users (id, user_id) VALUES (gen_random_uuid(), '<user_id>');

curl http://localhost:3000/admin/verifications?status=admin_review \
  -H "Authorization: Bearer ADMIN_TOKEN"
curl -X POST http://localhost:3000/admin/verifications/<verificationId>/approve \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

Beşinci onaylı kullanıcıdan itibaren yeni başvurular otomatik olarak peer
doğrulamaya düşmeye başlayacak.

---

## Klasör yapısı (yeni eklenenler)

```
src/
├── verification/
│   ├── verification.controller.ts   # tüm /verification/* endpoint'leri
│   ├── verification.service.ts      # ana iş mantığı
│   ├── title-classifier/            # madde 3-4: ünvan sınıflandırma motoru
│   ├── ocr/                         # OCR arayüzü + mock + google-vision sağlayıcıları
│   ├── storage/local-storage.service.ts  # private dosya depolama
│   ├── email/email.service.ts       # OTP e-postası (SMTP veya konsol)
│   └── peer/peer-selection.util.ts  # rastgele seçim + e-posta maskeleme
├── notifications/                   # GET /notifications, PATCH /:id/read
└── admin/                           # dashboard, üyelik inceleme kuyruğu, onay/red
```

## Sonraki adımlar (Faz 4+)

- Rate limiting (`@nestjs/throttler`) — özellikle `/auth/login` ve `/verification/verify-otp`
- Şüpheli doğrulama ağı tespiti (madde 9): aynı IP/cihazdan çoklu hesap, karşılıklı doğrulama döngüleri
- Gerçek object storage (S3/MinIO) entegrasyonu
- Admin paneli web arayüzü (Faz 6, Next.js) — şu an sadece API endpoint'leri var
- Anket, iş ilanları, mesajlaşma (40 maddelik listedeki Faz 2 kapsamı dışı özellikler)

