# EduBlog CMS Backend

Express.js + TypeScript + Prisma API for the Educational Blog & CMS platform.

## Quick start

```bash
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

API: `http://localhost:4000` · Health: `GET /health` · Routes under `/api`

## Database

**Default (local):** SQLite via `DATABASE_URL="file:./dev.db"` in `.env`.

**MySQL:** In `prisma/schema.prisma`, set `provider = "mysql"` and use:

`DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE"`

**PostgreSQL:** Set `provider = "postgresql"` and use:

`DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"`

Then run `npm run db:generate` and `npm run db:push` (or migrations in production).

## Seed credentials

- **Admin:** `admin@edu.az` / `Admin123!`
- Editor: `editor@edu.az` / `Editor123!`
- Teacher: `muellim@edu.az` / `Teacher123!`
- Author: `muellif@edu.az` / `Author123!`
- Student: `telebe@edu.az` / `Student123!`
