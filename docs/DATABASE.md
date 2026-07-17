# EduAz Verilənlər Bazası — Sxem icmalı

Prisma sxemi: `backend/prisma/schema.prisma`  
Default provider: **SQLite** (`DATABASE_URL="file:./dev.db"`).

## Diaqram (əsas modellər)

```mermaid
erDiagram
  User ||--o{ Article : yazar
  User ||--o{ Comment : yazar
  User ||--o{ Enrollment : qeydiyyat
  Category ||--o{ Article : kateqoriya
  Article ||--o{ ArticleTag : teqlər
  Tag ||--o{ ArticleTag : teqlər
  Course ||--o{ Lesson : dərslər
  Course ||--o{ Enrollment : tələbələr
  Menu ||--o{ MenuItem : elementlər
```

## İstifadəçi və auth

### `User`

| Sahə | Tip | Qeyd |
|------|-----|------|
| id | String (cuid) | PK |
| email | String | unikal |
| password | String | bcrypt hash |
| name | String | |
| role | Role enum | SUPER_ADMIN … STUDENT |
| avatar, bio | String? | profil |
| isVerified | Boolean | e-poçt təsdiqi |
| OAuth id-lər | googleId, facebookId, githubId | opsional |

Əlaqələr: `Article`, `Comment`, `Media`, `Enrollment`, `Bookmark`, `Like`, `ReadingHistory`, `RefreshToken`, `ActivityLog`.

### `RefreshToken`

JWT refresh token saxlama; `userId` FK, `expiresAt`.

## Məzmun

### `Category`

Ad, `slug`, təsvir, ikon, rəng, `parentId` (ağac), `sortOrder`, `isVisible`.

### `Tag` · `ArticleTag`

Çoxdan-çoxa: məqalə ↔ teq (`@@id([articleId, tagId])`).

### `Article`

| Sahə | Təsvir |
|------|--------|
| title, slug | Başlıq və URL |
| excerpt, content | Qısa və tam mətn (HTML) |
| featuredImage | Kapak şəkli URL |
| status | DRAFT, PUBLISHED, SCHEDULED, ARCHIVED |
| isPinned, isFeatured, isTrending | Ana səhifə bayraqları |
| publishedAt, scheduledAt | Dərc vaxtı |
| readingTime, viewCount, likeCount | Metrikalar |
| seoTitle, seoDescription, seoKeywords, ogImage | SEO |
| authorId, categoryId | FK |

Əlaqələr: `ArticleVersion`, `Comment`, `Bookmark`, `Like`, `ReadingHistory`.

### `ArticleVersion`

Məqalə redaktə tarixçəsi: `version`, `title`, `content`, `createdById`.

### `Comment` · `CommentLike`

Şərh ağacı (`parentId`); təsdiq `isApproved`; bəyənmələr `CommentLike`.

## Media

### `MediaFolder` · `Media`

Qovluq ağacı və fayl metadata (`filename`, `mimeType`, `path`, `uploadedById`).

## Səhifələr və naviqasiya

### `Page`

Statik səhifələr: `content`, `template`, `isPublished`, menyu sırası, SEO sahələri.

### `Menu` · `MenuItem`

`MenuItemType`: PAGE, CATEGORY, CUSTOM, EXTERNAL; nested `parentId`.

## Kurslar

### `Course`

`title`, `slug`, `description`, `image`, `level`, `duration`, `isPublished`, `price`.

### `CourseCategory`

Kurs ↔ kateqoriya əlaqəsi.

### `Lesson`

Kursa aid dərs: `slug`, `content`, `videoUrl`, `sortOrder`, `isFree`.

### `Enrollment` · `Certificate`

Tələbə irəliləyişi (`progress`); sertifikat `code` unikal.

## CMS blokları

| Model | Məqsəd |
|-------|--------|
| `Announcement` | Elanlar, link, aktivlik tarixləri |
| `Slider` | Ana səhifə slayder şəkilləri |
| `Testimonial` | İstifadəçi rəyləri |
| `FAQ` | Sual-cavab |
| `Event` | Tədbirlər |
| `Banner`, `Advertisement`, `Popup` | Marketinq UI |
| `Poll`, `PollOption`, `Survey` | Sorğu/anket |
| `NewsletterSubscriber` | Bülleten e-poçtları |
| `Setting` | JSON konfiq (`key` unikal) |
| `ActivityLog` | Audit jurnalı |
| `Notification` | İstifadəçi bildirişləri |

## Əlaqə və geribildirim

`ContactMessage`, `Feedback`, `EmailVerificationToken`, `PasswordResetToken`.

## Enumlar

- **Role:** SUPER_ADMIN, ADMIN, EDITOR, TEACHER, AUTHOR, STUDENT, GUEST  
- **ArticleStatus:** DRAFT, PUBLISHED, SCHEDULED, ARCHIVED  
- **MenuItemType:** PAGE, CATEGORY, CUSTOM, EXTERNAL  

## MySQL / PostgreSQL

`schema.prisma` içində `provider` dəyişin və `DATABASE_URL` uyğunlaşdırın. SQLite-a xas məhdudiyyətlər (məs. bəzi indekslər) Prisma tərəfindən providerə uyğun tətbiq olunur.

Seed: `cd backend && npm run db:seed` — nümunə kateqoriyalar, 12 məqalə (Unsplash `featuredImage`), kurs, menyu, parametrlər.

## Fayl sistemi

Yüklənmiş fayllar `UPLOAD_DIR` (default `uploads/`) altında; DB-də yalnız `path` saxlanılır.
