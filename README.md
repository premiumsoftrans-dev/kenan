# EduAz — Təhsil Bloqu & CMS | Educational Blog & CMS

Azərbaycan dilində təhsil məzmunu, bloq, kurslar və idarəetmə paneli üçün tam yığın platforma.

Full-stack educational blog and CMS for articles, courses, and admin content management (Azerbaijani-first UI).

---

## Azərbaycan

### Layihə haqqında

**EduAz** müəllimlər, tələbələr və valideynlər üçün məqalələr, kurslar, statik səhifələr və CMS modullarını birləşdirən monorepodur. Backend REST API, frontend isə Next.js App Router ilə qurulub.

### Texnologiya yığını

| Qat | Texnologiya |
|-----|-------------|
| API | Node.js, Express, TypeScript, Prisma |
| Verilənlər bazası | SQLite (default), MySQL/PostgreSQL (istehsal) |
| Frontend | Next.js 15, React 19, Tailwind CSS |
| Auth | JWT (access + refresh), rollar |
| Fayllar | Multer, `uploads/` qovluğu |

### Sürətli başlanğıc

```bash
cd /path/to/eduaz-platform
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
npm run setup
npm run dev
```

- **Frontend:** http://localhost:3000  
- **API:** http://localhost:4000/api  
- **Sağlamlıq:** http://localhost:4000/health  

### Demo giriş məlumatları

| Rol | E-poçt | Şifrə |
|-----|--------|-------|
| Super Admin | `admin@edu.az` | `Admin123!` |
| Redaktor | `editor@edu.az` | `Editor123!` |
| Müəllim | `muellim@edu.az` | `Teacher123!` |
| Müəllif | `muellif@edu.az` | `Author123!` |
| Tələbə | `telebe@edu.az` | `Student123!` |

### Docker

Yerli inkişaf üçün Docker **məcburi deyil** — SQLite `backend/prisma/dev.db` ilə birbaşa işləyir.

```bash
cp .env.example .env
docker compose build
docker compose up -d
```

PostgreSQL profili (opsional):

```bash
# backend/prisma/schema.prisma — provider = "postgresql"
# DATABASE_URL=postgresql://eduaz:...@postgres:5432/eduaz
docker compose --profile production up -d
```

Nginx nümunəsi: `nginx/nginx.conf` — `/` → frontend:3000, `/api` → backend:4000.

### MySQL / PostgreSQL keçidi

1. `backend/prisma/schema.prisma` faylında `datasource db` bölməsində `provider`-i `mysql` və ya `postgresql` edin.  
2. `backend/.env` içində `DATABASE_URL` uyğun connection string ilə yeniləyin.  
3. `cd backend && npx prisma migrate dev` və ya `prisma db push` işlədin.  
4. `npm run db:seed` ilə nümunə məlumatları yükləyin.

SQLite → PostgreSQL üçün Docker Compose-da `postgres` xidməti və `DATABASE_URL` istifadə edin.

### Qovluq strukturu

```
eduaz-platform/
├── backend/          # Express API, Prisma, seed
├── frontend/         # Next.js tətbiqi
├── docs/             # API, DB, quraşdırma sənədləri
├── nginx/            # Reverse proxy nümunəsi
├── docker-compose.yml
├── package.json      # Kök skriptlər (dev, build, setup)
└── .env.example
```

### Əsas funksiyalar

- Məqalələr (slug, SEO, versiyalar, bəyənmə, əlfəcin)
- Kateqoriyalar, teqlər, şərhlər
- Kurslar və dərslər, qeydiyyat
- Səhifələr, menyular, media kitabxanası
- CMS: slider, elan, FAQ, rəylər, tədbirlər, parametrlər
- Axtarış, xəritə, xəbər bülleteni, əlaqə forması
- Rol əsaslı idarəetmə paneli

### Hostinger / VPS / cPanel qeydləri

- **VPS (tövsiyə olunur):** Node 22, PM2 və ya Docker; Nginx reverse proxy; `CORS_ORIGIN` və `NEXT_PUBLIC_API_URL` istehsal domeninə uyğunlaşdırın.  
- **Hostinger Node hosting:** Backend və frontend üçün ayrıca tətbiqlər; API URL brauzerdə görünən domenə işarə etməlidir.  
- **cPanel:** Node.js Selector ilə backend; frontend statik/SSR üçün ayrıca build; `uploads` üçün yazıla bilən disk sahəsi təmin edin.  
- JWT secret-ları istehsalda mütləq dəyişin; HTTPS aktiv edin.

### Ekran görüntüləri (placeholder)

```
[screenshot: Ana səhifə — hero slider və seçilmiş məqalələr]
[screenshot: Məqalə siyahısı və kateqoriya filtrləri]
[screenshot: Məqalə detalı — featured image və şərhlər]
[screenshot: Admin panel — dashboard statistikası]
[screenshot: CMS — məqalə redaktoru]
```

Ətraflı: [docs/INSTALLATION.md](docs/INSTALLATION.md) · [docs/API.md](docs/API.md) · [docs/DATABASE.md](docs/DATABASE.md)

---

## English

### Project overview

**EduAz** is a monorepo educational blog and CMS with a TypeScript Express API and a Next.js frontend. Default local development uses SQLite; production can use PostgreSQL or MySQL via Prisma.

### Tech stack

Express + Prisma API (port **4000**), Next.js App Router (port **3000**), JWT authentication, file uploads under `uploads/`.

### Quick start

```bash
npm run setup    # install backend + frontend, prisma generate, db push, seed
npm run dev      # runs API and web concurrently
```

Copy `backend/.env.example` → `backend/.env` and `frontend/.env.example` → `frontend/.env.local` before first run.

Set `NEXT_PUBLIC_API_URL=http://localhost:4000/api` in the frontend env.

### Demo credentials

Admin: **admin@edu.az** / **Admin123!** (see Azerbaijani table above for other roles).

### Docker

Local SQLite development does **not** require Docker. For containerized deployment:

```bash
docker compose up -d --build
```

See root `.env.example` and `docker-compose.yml` for `DATABASE_URL`, JWT secrets, and build args.

### Database migration (MySQL / PostgreSQL)

Change `provider` in `backend/prisma/schema.prisma`, update `DATABASE_URL`, run `prisma db push` or migrations, then `npm run db:seed`.

### Folder structure

See the tree in the Azerbaijani section above.

### Features

Articles with SEO and versioning, categories/tags, comments, courses/lessons/enrollments, pages/menus, media library, CMS blocks (sliders, FAQs, announcements), search, newsletter, role-based admin.

### Hosting notes

Use a reverse proxy (see `nginx/nginx.conf`), align `CORS_ORIGIN` and `NEXT_PUBLIC_API_URL` with your public domain, persist `uploads` and the database volume, and rotate JWT secrets in production.

### Screenshots (placeholder)

Replace bracket placeholders in the Azerbaijani section with real images in `docs/assets/` when available.

### Root scripts

| Script | Description |
|--------|-------------|
| `npm run setup` | Install all deps + database seed |
| `npm run dev` | Backend + frontend dev servers |
| `npm run build` | Production builds |
| `npm run start` | Production start (both apps) |
| `npm run db:setup` | Prisma generate, push, seed |

---

MIT · EduAz Platform
