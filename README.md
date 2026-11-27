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

3. Install dependensi. Prisma Client ikut dibuat otomatis:

   ```
   npm install
   ```

4. Buat tabel di database:

   ```
   npm run db:deploy
   ```

5. Isi data demo (akun, produk, metode pembayaran, transaksi contoh). Aman dijalankan berulang:

   ```
   npm run db:seed
   ```

6. Jalankan server pengembangan, lalu buka http://localhost:3000:

   ```
   npm run dev
   ```

## Akun demo

Hanya untuk pengembangan dan demo.

| Role | Email | Password | Nomor |
|---|---|---|---|
| Admin | `admin@pulsaku.test` | `Admin123!` | - |
| Pelanggan | `budi@pulsaku.test` | `Budi123!` | `081234567890` (saldo Rp 45.000, paket 20 GB aktif, 10 transaksi contoh) |
| Pelanggan | `sari@pulsaku.test` | `Sari123!` | `082111222333` |

Semua harga dan kuota adalah data dummy.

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
| `npm run db:migrate` | Buat dan terapkan migrasi baru setelah mengubah `prisma/schema.prisma` (pengembangan) |
| `npm run db:deploy` | Terapkan migrasi yang sudah ada |
| `npm run db:seed` | Isi data demo |
| `npm run db:reset` | Hapus semua data, terapkan ulang migrasi. Lanjutkan dengan `npm run db:seed` |
| `npm run db:studio` | Buka Prisma Studio untuk melihat isi database |

## Masalah umum

- **Port 3000 sudah dipakai aplikasi lain.** Jalankan di port lain: `npm run dev -- -p 3100`, lalu buka http://localhost:3100.
- **Perubahan kode atau tampilan tidak muncul saat `npm run dev`.** Cache pengembangan Next.js kadang tertinggal. Hentikan server (Ctrl+C), hapus folder `.next`, lalu jalankan `npm run dev` lagi.
- **Tidak bisa login di hasil `npm start` lewat alamat selain localhost.** Cookie sesi pada mode produksi hanya dikirim lewat HTTPS, kecuali di `localhost`.

## Uji coba hasil build

```
npm run build
npm start
```

Lalu buka http://localhost:3000 dan masuk dengan akun demo di atas.

## Catatan pengiriman

Saat menyalin proyek ke laptop lain, jangan sertakan `node_modules/`, `.next/`, dan `.env`. Penerima menjalankan langkah Setup di atas dengan password PostgreSQL miliknya sendiri.
