# FarmaSöz Admin Panel

Next.js (App Router) tabanlı web admin paneli. Backend'deki `/admin/*`
endpoint'lerini kullanır — ayrı bir uygulama olarak backend'den bağımsız
deploy edilir (mimari dokümanındaki tasarıma uygun).

**Bu panel burada gerçekten `npm install` + `npx next build` ile test edildi
ve hatasız derlendi.**

---

## Neler var

- **Giriş** (`/login`) — sadece `role: admin` olan hesaplarla açılır
- **Dashboard** (`/dashboard`) — toplam/onaylı/bekleyen/reddedilmiş kullanıcı sayıları
- **Üyelik İncelemeleri** (`/verifications`) — durum filtreli liste + detay sayfası:
  - OCR ile okunan bilgiler
  - **Personel kartı ve selfie fotoğrafı görüntüleme** (private storage'dan,
    yetkili admin token'ıyla çekiliyor)
  - Peer doğrulama sonuçları (kim ne cevap verdi)
  - **Onayla / Reddet** (red nedeni girilebilir)
- **Ünvan Listesi** (`/job-titles`) — madde 3-6: yönetici/kabul edilebilir
  unvan listesini görüntüleme, yeni unvan ekleme, aktif/pasif yapma
- **Şikayetler** (`/reports`) — bekleyen şikayetleri inceleme, "incelendi" /
  "reddet" olarak işaretleme

---

## Kurulum

```bash
npm install
cp .env.example .env.local
```

`.env.local` içindeki `NEXT_PUBLIC_API_BASE_URL`'in backend'inin adresini
gösterdiğinden emin olun (yerelde genelde `http://localhost:3000`).

```bash
npm run dev
```

`http://localhost:3001` üzerinde açmak istersen (backend zaten 3000'i
kullandığı için çakışmaması adına):
```bash
npm run dev -- -p 3001
```

---

## Admin hesabı oluşturma

Backend'in `/auth/register` ile açtığı hesaplar varsayılan olarak `role: user`
olur. Bir hesabı admin yapmak için veritabanında elle güncelleme gerekir
(Prisma Studio kullanmak en kolayı):

```bash
cd ../farmasoz_backend
npx prisma studio
```

Açılan arayüzde:
1. `users` tablosunda ilgili kullanıcıyı bul, `role` alanını `admin` yap
2. `admin_users` tablosuna o kullanıcının `id`'siyle yeni bir satır ekle
   (`permissions` boş bırakılabilir)

Ardından o hesapla admin panelden giriş yapabilirsin.

---

## Klasör yapısı

```
src/
├── app/
│   ├── login/page.tsx
│   ├── dashboard/page.tsx
│   ├── verifications/page.tsx        # liste + filtre
│   ├── verifications/[id]/page.tsx   # detay + onay/red + görsel görüntüleme
│   ├── job-titles/page.tsx
│   └── reports/page.tsx
├── components/
│   ├── AuthGuard.tsx    # token yoksa /login'e yönlendirir, Sidebar'ı sarar
│   ├── Sidebar.tsx
│   └── StageBadge.tsx
├── lib/
│   ├── api.ts           # fetch wrapper, 401'de otomatik logout
│   └── auth.ts          # localStorage token yönetimi
└── types/index.ts       # backend response tipleri
```

## Bilinen sınırlamalar (MVP)

- Kimlik doğrulama `localStorage`'da tutuluyor (httpOnly cookie değil) —
  internal bir admin aracı için MVP'de kabul edilebilir, ama public'e
  açık bir üründe cookie tabanlı session'a geçilmesi önerilir
- Sayfalama (pagination) üyelik listesinde yok — kullanıcı sayısı arttıkça eklenmeli
- Audit log görüntüleme arayüzü yok (backend'de kayıt tutuluyor ama panelde
  henüz gösterilmiyor)

## Sonraki adımlar

- Audit log görüntüleme sayfası
- Firma / domain yönetimi arayüzü (backend endpoint'leri hazır: `/admin/companies`)
- Haber ekleme arayüzü (`/admin/news` — backend'de henüz yok, madde 14)
