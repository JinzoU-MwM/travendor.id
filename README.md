# Travendor Platform

Travendor sekarang berjalan sebagai monorepo dengan dua aplikasi utama:

- `apps/web`: frontend Next.js untuk marketplace dan workspace buyer/vendor/admin
- `apps/api`: backend NestJS yang menangani auth, API, database access, dan worker jobs
- `packages/contracts`: shared DTO, enum, dan response types antara web dan API

Legacy single-app implementation lama sudah diarsipkan di `legacy/root-next-app` dan bukan lagi runtime aktif.

## Workspace Layout

```text
apps/
  api/        NestJS backend service
  web/        Next.js frontend
packages/
  contracts/  Shared TypeScript contracts
legacy/
  root-next-app/  Archived pre-cutover app
```

## Local Development

1. Salin `.env.example` menjadi `.env`
2. Pastikan Postgres berjalan dan `DATABASE_URL` mengarah ke instance yang benar
3. Install dependencies:

```bash
corepack pnpm install
```

4. Generate Prisma client dan siapkan database:

```bash
corepack pnpm db:generate
corepack pnpm db:push
corepack pnpm db:seed
```

5. Jalankan web dan API bersamaan:

```bash
corepack pnpm dev
```

Aplikasi default:

- Web: `http://localhost:3000`
- API: `http://localhost:4000`

## Useful Commands

```bash
corepack pnpm build
corepack pnpm build:web
corepack pnpm build:api
corepack pnpm db:migrate
corepack pnpm db:sql
```

## Environment Notes

- `APP_BASE_URL` adalah URL frontend Next.js
- `INTERNAL_API_BASE_URL` dan `NEXT_PUBLIC_API_BASE_URL` menunjuk ke backend NestJS
- `WORKOS_REDIRECT_URI` harus menunjuk ke backend callback: `/api/auth/callback`
- `PG_BOSS_ENABLE_WORKERS=true` untuk mengaktifkan worker jobs di service API

## Deployment Shape

- Deploy `apps/web` sebagai service frontend Next.js
- Deploy `apps/api` sebagai service backend NestJS
- Simpan secret database, session, WorkOS, Sentry, dan job worker hanya di environment backend
- Frontend hanya butuh base URL backend dan public observability config