# EduAz — Ətraflı quraşdırma | Detailed installation

## Tələblər

- **Node.js** 20+ (tövsiyə: 22 LTS)
- **npm** 9+
- Git
- (Opsional) Docker & Docker Compose
- (Opsional) PostgreSQL 16+ və ya MySQL 8+ istehsal üçün

---

## 1. Repozitoriyanı əldə etmək

```bash
git clone <repo-url> eduaz-platform
cd eduaz-platform
```

---

## 2. Mühit faylları

### Backend

```bash
cp backend/.env.example backend/.env
```

Əsas dəyişənlər:

| Dəyişən | Nümunə |
|---------|--------|
| PORT | 4000 |
| DATABASE_URL | `file:./dev.db` |
| JWT_ACCESS_SECRET | min. 32 simvol |
| JWT_REFRESH_SECRET | min. 32 simvol |
| CORS_ORIGIN | http://localhost:3000 |
| UPLOAD_DIR | uploads |

### Frontend

```bash
cp frontend/.env.example frontend/.env.local
```

```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

İstehsalda brauzer eyni domen üzərindən API-yə gedirsə, məsələn: `https://edu.az/api`.

### Kök (Docker)

```bash
cp .env.example .env
```

---

## 3. Bir əmrlə quraşdırma (tövsiyə olunur)

Repozitoriya kökündən:

```bash
npm install          # concurrently (kök)
npm run setup        # backend + frontend install, prisma, seed
```

`setup` ardıcıllığı:

1. `npm install --prefix backend`
2. `npm install --prefix frontend`
3. `npm run db:setup --prefix backend` → `prisma generate`, `db push`, `seed`

---

## 4. İnkişaf serverləri

```bash
npm run dev
```

Ayrıca terminallar:

```bash
npm run dev:backend   # http://localhost:4000
npm run dev:frontend  # http://localhost:3000
```

Yoxlama:

```bash
curl -s http://localhost:4000/health
```

---

## 5. Verilənlər bazası əməliyyatları

```bash
cd backend
npm run db:generate   # Prisma client
npm run db:push       # sxemi tətbiq et (migrate olmadan)
npm run db:seed       # nümunə məlumat
npm run db:setup      # hamısı birlikdə
```

SQLite faylı: `backend/prisma/dev.db` (`.env`-dəki yola görə).

**Diqqət:** `db:seed` mövcud cədvəlləri təmizləyib yenidən doldurur (development).

---

## 6. İstehsal build

```bash
npm run build
npm run start
```

Backend əvvəlcə `tsc` ilə `dist/` yaradır; frontend `next build` + `next start`.

---

## 7. Docker ilə quraşdırma

Yerli SQLite ilə Docker **lazım deyil**. Konteyner üçün:

```bash
docker compose build
docker compose up -d
```

Servislər:

- Frontend: `:3000`
- Backend: `:4000`
- Postgres (profil `production`): daxili şəbəkə

Backend konteyneri başlayanda `prisma db push` işlədilir; `uploads` və `data` volume-ları persist edilir.

`NEXT_PUBLIC_API_URL` frontend **build** zamanı təyin olunur (`docker-compose.yml` build args).

Nginx:

1. `nginx/nginx.conf` redaktə edin (`server_name`).
2. Compose faylında `nginx` xidmətinin şərhlərini açın.
3. `docker compose up -d nginx`

---

## 8. PostgreSQL / MySQL keçidi

1. `backend/prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql" // və ya "mysql"
  url      = env("DATABASE_URL")
}
```

2. `DATABASE_URL` nümunələri:

```
postgresql://user:pass@localhost:5432/eduaz?schema=public
mysql://user:pass@localhost:3306/eduaz
```

3. Sxemi tətbiq:

```bash
cd backend
npx prisma migrate dev --name init   # və ya db push
npm run db:seed
```

Docker Postgres:

```bash
# .env: DATABASE_URL=postgresql://eduaz:eduaz_secret_change_me@postgres:5432/eduaz
docker compose --profile production up -d
```

---

## 9. Hostinger / VPS / cPanel

### VPS (Ubuntu)

```bash
# Node 22, nginx, certbot
npm run build
# PM2 nümunəsi:
pm2 start backend/dist/index.js --name eduaz-api
cd frontend && pm2 start npm --name eduaz-web -- start
```

Nginx `proxy_pass` — `nginx/nginx.conf` nümunəsi.

### Hostinger

Node.js hosting panelində backend root `backend`, start `node dist/index.js`. Frontend üçün ayrıca Node tətbiqi və ya statik export strategiyası (layihə SSR istifadə edir — `next start` tövsiyə olunur).

### cPanel

Node.js Selector ilə API; `uploads` üçün yazıla bilən path; cron/e-posta SMTP `Setting` JSON-dan oxunur.

Ümumi:

- `CORS_ORIGIN` = frontend origin
- `NEXT_PUBLIC_API_URL` = ictimai API URL
- JWT secret-ları təsadüfi və uzun
- HTTPS

---

## 10. Demo hesablar (seed)

| E-poçt | Şifrə |
|--------|-------|
| admin@edu.az | Admin123! |
| editor@edu.az | Editor123! |
| muellim@edu.az | Teacher123! |

---

## 11. Problemlərin həlli

| Problem | Həll |
|---------|------|
| CORS xətası | `CORS_ORIGIN` frontend URL ilə eyni |
| 401 API | Token və ya `NEXT_PUBLIC_API_URL` yoxlayın |
| Prisma client | `cd backend && npx prisma generate` |
| Port məşğul | `PORT` / frontend 3000 dəyişin |
| Boş şəkillər | `npm run db:seed` — məqalələrdə Unsplash URL |

---

## 12. Əlaqəli sənədlər

- [README.md](../README.md) — ümumi baxış
- [API.md](./API.md) — endpointlər
- [DATABASE.md](./DATABASE.md) — modellər
