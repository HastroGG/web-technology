# Kampüs Etkinlik API (backend)

## Çalıştırma
```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içindeki MONGODB_URI'yi kendi Atlas adresinle değiştir (sonuna /kampus ekle)
# JWT_SECRET için: node -p "require('crypto').randomBytes(48).toString('hex')"
npm run seed           # veritabanına 6 örnek etkinlik ekler (her çalışmada sıfırlar; 2 tanesi geçmiş tarihli)
npm run dev
```
Sunucu: http://localhost:3000

## Ortam değişkenleri
| Değişken | Açıklama | Varsayılan |
|----------|----------|------------|
| PORT | Sunucunun dinleyeceği port | 3000 |
| MONGODB_URI | MongoDB bağlantı adresi (gerçek adres sadece `.env`'de, repoya girmez) | — |
| JWT_SECRET | Token'ları imzalayan gizli anahtar (uzun, rastgele; **zorunlu**, yoksa sunucu açılmaz) | — |
| JWT_EXPIRES_IN | Token geçerlilik süresi | 1h |
| CORS_ORIGIN | İzin verilen frontend adresi (örn. `http://localhost:5173`, sonunda `/` yok) | — |

## REST sözleşmesi
| Method | Endpoint | Amaç | Token | Başarılı | Hata |
|--------|----------|------|-------|----------|------|
| GET | /health | Sunucu durumu | — | 200 | — |
| POST | /auth/register | Kayıt (`name`, `email`, `password`) | — | 201 | 400, 409 |
| POST | /auth/login | Giriş, `{ token, user }` döner | — | 200 | 400, 401 |
| GET | /auth/me | Token sahibi | gerekli | 200 | 401 |
| GET | /events | Liste (`?search=`, `?category=`) | — | 200 | — |
| GET | /events/upcoming | Bugün ve sonrası | — | 200 | — |
| GET | /events/:id | Tek etkinlik | — | 200 | 404 |
| POST | /events | Yeni etkinlik (`owner` token'dan) | gerekli | 201 | 400, 401 |
| PATCH | /events/:id | Güncelle (sadece sahibi) | gerekli | 200 | 400, 401, 403, 404 |
| DELETE | /events/:id | Sil (sadece sahibi) | gerekli | 204 | 401, 403, 404 |

Korumalı isteklerde başlık: `Authorization: Bearer <token>`.
`401`: token yok, bozuk ya da süresi dolmuş. `403`: token geçerli ama etkinlik senin değil.

**Tarih biçimi:** her yerde `GG-AA-YYYY` (örn. `"15-10-2026"`). `2026-12-20` gibi biçimler 400 döner.
Geçersiz ya da olmayan id her yerde 404 döner.

**Status code'lar:** 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 404 bulunamadı

**Hata biçimi (hepsinde aynı):**
```json
{ "error": { "message": "Event not found" } }
```
Geçersiz biçimli id (`/events/yok`) de 404 döner. Beklenmeyen hata: 500 `Server error`.

**POST /events body örneği** (`title` en az 3 harf, `category` ["Seminer","Atölye","Söyleşi","Yarışma","Konser"], `date` zorunlu; kurallar Mongoose schema'sında):
```json
{ "title": "Git Atölyesi", "category": "Atölye", "date": "01-12-2026", "capacity": 30 }
```
