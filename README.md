# PulsaKu

Website beli pulsa dan paket data prabayar. Pembayaran disimulasikan. Spesifikasi lengkap ada di [PRD.md](PRD.md), konteks proyek di [PROJECT_BRIEF.md](PROJECT_BRIEF.md).

Stack: Next.js (App Router) + TypeScript, Tailwind CSS, Prisma + PostgreSQL, Zod, jose + bcryptjs, Recharts, Vitest.

## Prasyarat

- Node.js 22 LTS (https://nodejs.org)
- PostgreSQL 14 atau lebih baru, terpasang lokal (installer Windows dari https://www.postgresql.org/download/windows/). Catat password user `postgres` yang dibuat saat instalasi.

Docker tidak diperlukan.

## Setup

1. Buat database bernama `pulsaku`, lewat pgAdmin atau dari terminal:

   ```
   "C:\Program Files\PostgreSQL\14\bin\createdb.exe" -U postgres pulsaku
   ```

   Sesuaikan angka `14` dengan versi PostgreSQL yang terpasang.

2. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL` (password dan port PostgreSQL) dan `SESSION_SECRET`.

3. Install dependensi:

   ```
   npm install
   ```

4. Jalankan server pengembangan, lalu buka http://localhost:3000:

   ```
   npm run dev
   ```

Langkah migrate, seed, dan daftar akun demo ditambahkan di Fase 1.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate tipe route lalu `tsc --noEmit` |
| `npm test` | Semua unit test (Vitest) |
| `npx vitest run src/lib/money.test.ts` | Satu file test |

## Catatan pengiriman

Saat menyalin proyek ke laptop lain, jangan sertakan `node_modules/`, `.next/`, dan `.env`. Penerima menjalankan langkah Setup di atas dengan password PostgreSQL miliknya sendiri.
