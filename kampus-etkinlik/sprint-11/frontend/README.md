# Kampüs Etkinlik · Frontend (React + Vite)

Backend (`../backend`) ile Axios üzerinden konuşur.

## Çalıştırma
```bash
cd frontend
npm install
cp .env.example .env   # Windows: copy .env.example .env
npm run dev            # http://localhost:5173
```
Backend de açık olmalı (`cd ../backend && npm run seed && npm run dev`).

## Ortam değişkeni
| Değişken | Açıklama |
|----------|----------|
| VITE_API_BASE_URL | API adresi (örn. `http://localhost:3000`). Değiştirince Vite'ı yeniden başlat. |

Backend tarafında `backend/.env` içindeki `CORS_ORIGIN` bu frontend'in adresi olmalı (`http://localhost:5173`).

## Yapı
- `src/api/` — `client.ts` (tek Axios istemcisi, token interceptor, hata mesajı yardımcısı), `event-service.ts`, `auth-service.ts`
- `src/context/` — `AuthContext` (oturum), `EventsContext` (etkinlik listesi)
- `src/components/auth/ProtectedRoute.tsx` — giriş isteyen sayfaları sarar
