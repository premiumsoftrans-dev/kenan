# EduAz API Sənədləşməsi

Baza URL (yerli): `http://localhost:4000/api`

Ümumi cavab formatı:

```json
{
  "success": true,
  "message": "Əməliyyat uğurlu",
  "data": { }
}
```

Xəta halında `success: false` və HTTP status kodu (məs. 401, 403, 404, 422).

## Autentifikasiya

Çox endpoint üçün **Bearer** token:

```
Authorization: Bearer <accessToken>
```

Alternativ: `accessToken` HTTP-only cookie (brauzer sessiyası).

| Rol qrupu | Rollar |
|-----------|--------|
| Admin | `SUPER_ADMIN`, `ADMIN` |
| Məzmun | `EDITOR`, `TEACHER`, `AUTHOR` (+ admin) |

---

## Auth — `/api/auth`

### `POST /auth/register`

**Auth:** yoxdur  
**Təsvir:** Yeni istifadəçi qeydiyyatı.

**Nümunə sorğu:**

```json
{
  "email": "yeni@edu.az",
  "password": "Sifre123!",
  "name": "Yeni İstifadəçi"
}
```

**Nümunə cavab:** `201` — istifadəçi və tokenlər.

### `POST /auth/login`

**Auth:** yoxdur (rate limit: 30/15 dəq)

```json
{
  "email": "admin@edu.az",
  "password": "Admin123!"
}
```

**Cavab:** `accessToken`, `refreshToken`, istifadəçi profili.

### `POST /auth/refresh`

```json
{ "refreshToken": "<token>" }
```

### `POST /auth/logout`

**Auth:** tələb olunur

### `POST /auth/forgot-password` · `POST /auth/reset-password` · `POST /auth/verify-email`

**Auth:** yoxdur — e-poçt/token axını.

### `GET /auth/me`

**Auth:** tələb olunur — cari istifadəçi.

---

## Məqalələr — `/api/articles`

### `GET /articles`

**Auth:** opsional  
**Query:** `page`, `limit`, `status`, `categoryId`, `tag`, `search`, `featured`, `sort`

**Cavab:** səhifələnmiş məqalə siyahısı.

### `GET /articles/slug/:slug`

**Auth:** opsional — slug ilə dərc olunmuş məqalə (+ baxış sayğacı).

### `GET /articles/:id`

**Auth:** opsional

### `POST /articles`

**Auth:** məzmun rolları

```json
{
  "title": "Yeni məqalə",
  "content": "<p>Mətn</p>",
  "categoryId": "clxxx...",
  "status": "DRAFT"
}
```

### `PUT /articles/:id` · `DELETE /articles/:id`

**Auth:** məzmun rolları

### `GET /articles/:id/preview` · `GET /articles/:id/versions`

**Auth:** məzmun — qaralama önizləmə və versiya tarixçəsi.

### `POST /articles/:id/publish` · `/schedule` · `/pin` · `/feature`

**Auth:** məzmun — dərc, planlaşdırma, sancaqlama, seçilmiş.

### `POST /articles/:id/like` · `POST /articles/:id/bookmark`

**Auth:** giriş tələb olunur

---

## Kateqoriyalar — `/api/categories`

| Metod | Yol | Auth |
|-------|-----|------|
| GET | `/` | yox |
| GET | `/:id` | yox |
| POST | `/` | məzmun |
| PUT | `/:id` | məzmun |
| DELETE | `/:id` | admin |

---

## Teqlər — `/api/tags`

Eyni CRUD nümunəsi: `GET` açıq, yazma əməliyyatları məzmun rolları.

---

## Şərhlər — `/api/comments`

| Metod | Yol | Auth |
|-------|-----|------|
| GET | `/` | yox (`articleId` query) |
| POST | `/` | giriş |
| PUT | `/:id` | müəllif |
| DELETE | `/:id` | müəllif/admin |
| POST | `/:id/like` | giriş |
| PATCH | `/:id/approve` | admin/məzmun |

---

## Kurslar — `/api/courses`

| Metod | Yol | Auth |
|-------|-----|------|
| GET | `/` | opsional |
| GET | `/:id` | opsional |
| POST | `/` | məzmun |
| PUT/DELETE | `/:id` | məzmun / admin |
| GET | `/:courseId/lessons` | yox |
| POST/PUT/DELETE | `/:courseId/lessons/...` | məzmun |
| POST | `/:courseId/enroll` | giriş |

---

## Səhifələr — `/api/pages`

`GET /` — siyahı; `GET /:id` — opsional auth ilə məzmun; CRUD məzmun/admin üçün.

---

## Menyular — `/api/menus`

`GET` açıq; yaratma/redaktə admin; `/:menuId/items` alt resursları.

---

## Media — `/api/media`

**Auth:** məzmun rolları (siyahı, yükləmə, qovluqlar).

`POST /upload` — `multipart/form-data`, sahə adı: `file`.

Statik fayllar: `GET http://localhost:4000/uploads/...`

---

## İstifadəçilər — `/api/users`

CRUD endpointləri (layihə konfiqurasiyasına görə admin panelindən istifadə).

---

## CMS — `/api/...` (kök marshrutlar)

Hər biri standart CRUD (`GET`, `GET /:id`, `POST`, `PUT`, `DELETE`) unless noted:

| Prefiks | Təsvir | Yazma auth |
|---------|--------|------------|
| `/announcements` | Elanlar | admin/məzmun |
| `/sliders` | Ana səhifə slider | admin/məzmun |
| `/testimonials` | Rəylər | admin/məzmun |
| `/faqs` | Tez-tez verilən suallar | admin/məzmun |
| `/events` | Tədbirlər | admin/məzmun |
| `/banners` | Bannerlər | admin |
| `/advertisements` | Reklamlar | admin |
| `/popups` | Pop-up | admin |
| `/polls` | Sorğular | admin |
| `/surveys` | Anketlər | admin |

### İctimai əməliyyatlar

- `POST /newsletter/subscribe` — `{ "email": "a@b.az" }`
- `POST /contact` — əlaqə forması
- `POST /feedback` — rəy forması
- `GET /search?q=...` — ümumi axtarış
- `GET /sitemap` — SEO xəritə məlumatı
- `GET /settings` — ictimai parametrlər (ümumi, tema, sosial)

### Admin əməliyyatlar

- `GET /contact` — mesaj siyahısı (admin)
- `GET /stats/dashboard` — panel statistikası (admin)
- `POST/PUT/DELETE /settings` — parametrlər (admin)
- `GET /activity-logs` — fəaliyyət jurnalı (admin)

---

## AI köməkçisi — `/api/ai`

Yerli (xarici API açarı tələb etməyən) AI funksiyaları.

### `GET /ai/search?q=riyaziyyat`

**Auth:** yoxdur  
AI genişləndirməli axtarış — sinonimlər və əlaqəli açar sözlərlə məqalə axtarışı.

### `POST /ai/tags`

**Auth:** məzmun rolları

```json
{ "title": "Başlık", "content": "<p>Mətn...</p>" }
```

**Cavab:** `{ "tags": ["Riyaziyyat", "İmtahan", ...] }`

### `POST /ai/seo`

**Auth:** məzmun rolları — SEO başlıq, təsvir, açar sözlər, bal (0–100) və tövsiyələr.

### `POST /ai/assistant`

**Auth:** məzmun rolları — qaralama HTML və kontur təklifi.

---

## Sağlamlıq

`GET /health` (API prefiksi olmadan) — server statusu.

```json
{
  "success": true,
  "message": "Server işləyir",
  "data": { "env": "development" }
}
```

---

## Rate limit

- Ümumi `/api/*`: 300 sorğu / 15 dəqiqə
- `/api/auth/login` və `/register`: 30 / 15 dəqiqə

---

Əlavə detallar üçün mənbə kodu: `backend/src/routes/` və `backend/src/controllers/`.
