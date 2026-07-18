# public_html — ZIP arxiv

Bu qovluqda hostingə (cPanel / Hostinger / `public_html`) yükləmək üçün hazır ZIP var.

## Fayl
- **`eduaz-platform.zip`** (~215 KB) — EduAz platformasının tam mənbə kodu  
  (`node_modules`, `.env`, database faylları daxil deyil)

## Hostinger / cPanel addımları
1. `eduaz-platform.zip` faylını File Manager ilə `public_html` (və ya alt qovluğa) yükləyin.
2. Sağ klik → **Extract**.
3. SSH və ya Terminal ilə:
   ```bash
   npm run setup
   ```
4. `backend/.env` və `frontend/.env.local` fayllarını `.env.example` əsasında doldurun.
5. Node.js dəstəyi olan hostingdə:
   ```bash
   npm run build
   npm run start
   ```
   və ya VPS-də Docker: `docker compose up -d`

Ətraflı: arxiv içindəki `docs/INSTALLATION.md` və `README.md`.

**Admin:** `admin@edu.az` / `Admin123!` (seed-dən sonra)
