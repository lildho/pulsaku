# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# PulsaKu

Website beli pulsa dan paket data prabayar (tugas ujian). Dua role: PELANGGAN dan ADMIN. Pembayaran disimulasikan, saldo dan kuota hanya angka di database.

Baca PROJECT_BRIEF.md dan PRD.md sebelum mengubah kode. PRD.md adalah sumber kebenaran: jika kode dan PRD berbeda, perbarui PRD dulu, baru kode.

## Status repo

Fase 0 sampai 9 selesai (PRD bagian 10). Semua fase PRD selesai; fitur opsional (PRD bagian 10) hanya jika diminta.

## Stack
Next.js App Router + TypeScript, Tailwind, Prisma + PostgreSQL 14+ lokal (tanpa Docker), Zod, jose + bcryptjs, Recharts, Vitest. Mutasi lewat Server Actions; export CSV lewat Route Handler.

## Aturan
- Semua teks UI dalam Bahasa Indonesia. Nama kode (variabel, fungsi, tabel) dalam Bahasa Inggris.
- Tampilan harus mengikuti aset di design/. Lihat screenshot dan kode HTML di folder halaman terkait sebelum membuat UI.
- Uang adalah Int rupiah. Format lewat src/lib/money.ts.
- Logika bisnis ada di src/lib, bukan di komponen. Aturan PAID hanya boleh ada satu implementasi (src/lib/services/transaction.ts).
- Cek role dan kepemilikan data di server pada setiap Server Action dan Route Handler.
- Validasi input dengan Zod di server.
- Jangan menambah fitur di luar PRD. Jika perlu, tanyakan dulu.
- Kerjakan satu fase PRD per sesi. Jalankan lint, typecheck, dan test sebelum menyatakan fase selesai.

## Arsitektur inti

- `src/lib/services/transaction.ts` berisi `createTransaction`, `payTransaction`, `cancelTransaction`, `failTransaction`. Pembayaran pelanggan (checkout) dan tombol Konfirmasi admin memanggil `payTransaction` yang sama.
- Idempotensi PAID: di dalam satu `prisma.$transaction`, `updateMany` dengan filter `status = PENDING`. Jika count 0, gagalkan dengan "Transaksi sudah diproses". Baru setelah itu terapkan efek:
  - PULSA: `balance += nominal`; `activeUntil = max(now, activeUntil) + validityDays`.
  - PAKET: buat ActivePackage baru (`quotaTotalMb = quotaLeftMb = quotaMb`, `expiredAt = now + validityDays`).
- Transisi status hanya dari PENDING ke PAID, FAILED, atau CANCELLED. Ketiganya final.
- `Transaction.amount` adalah salinan `product.price` saat transaksi dibuat. `paymentMethodId` nullable karena transaksi dibuat sebelum metode dipilih.
- Nomor invoice `INV-YYYYMMDD-NNNN`: tanggal Asia/Jakarta, urut per hari, dibuat di dalam DB transaction, retry jika bentrok unik (`src/lib/invoice.ts`).
- Nomor HP: normalisasi `+62`/`62` menjadi `0`; valid jika diawali `08`, 10 sampai 13 digit (`src/lib/phone.ts`).
- Waktu disimpan UTC, ditampilkan Asia/Jakarta. Agregasi per hari (grafik, laporan) juga memakai hari Asia/Jakarta.
- Sesi: cookie httpOnly bertanda tangan jose, sameSite lax, 7 hari. Setiap request harus menolak pengguna `isActive = false`, bukan hanya saat login.
- Redirect role: pelanggan di `/admin/*` ke `/dashboard`; admin di halaman pelanggan ke `/admin`. Guard di middleware tidak cukup: tetap cek di server.
- Pagination dan filter selalu server-side lewat query string.
- Relasi tanpa cascade delete. Hapus produk, nomor, atau metode pembayaran yang sudah punya transaksi ditolak.
- Skema Prisma lengkap ada di PRD bagian 6. Data seed (akun demo, produk, transaksi demo) ada di PRD bagian 7; seed harus idempotent.

## Design

- `design/<halaman>_pulsaku/` berisi `code.html` (Tailwind CDN + Stitch) dan `screen.png`. Halaman masuk, daftar, dan beli pulsa hanya punya `code.html`.
- Pemetaan folder ke route: masuk=`/login`, daftar=`/register`, dashboard_pelanggan=`/dashboard`, beli_pulsa=`/beli-pulsa`, paket_data=`/paket-data`, checkout=`/checkout/[invoiceNo]`, pembayaran_berhasil=`/transaksi/[invoiceNo]`, riwayat_transaksi=`/riwayat`, profil_pelanggan=`/profil`, dashboard_admin=`/admin`, daftar_produk_admin=`/admin/produk`, formulir_produk_admin=`/admin/produk/baru` dan `/admin/produk/[id]/edit`, daftar_transaksi_admin=`/admin/transaksi`, daftar_pengguna_admin=`/admin/pengguna`, metode_pembayaran_admin=`/admin/metode-pembayaran`, laporan_penjualan_admin=`/admin/laporan`.
- Token warna, tipografi, radius, dan shadow ada di `design/pulsaku_digital/DESIGN.md` dan `tailwind.config` di tiap `code.html`. Pindahkan token ke konfigurasi Tailwind proyek, jangan hardcode per komponen. Font: Inter lewat next/font.
- Mockup memuat elemen di luar scope: badge/logo operator (Telkomsel, Indosat, dll.), promo, cashback, poin, biaya admin. Jangan dibuat. PRD menang jika mockup dan PRD berbeda. Jangan memakai nama, logo, atau identitas visual Telkomsel.

## Perintah
- `npm install`: install dependensi.
- `npm run dev`: server pengembangan di http://localhost:3000.
- `npm run build`: build produksi.
- `npm run lint`: ESLint.
- `npm run typecheck`: `next typegen` lalu `tsc --noEmit`. Typegen wajib karena tipe global `LayoutProps`/`PageProps` dihasilkan Next.
- `npm test`: semua test Vitest (`src/**/*.test.ts`). Satu file: `npx vitest run src/lib/money.test.ts`. Satu test: tambah `-t "nama test"`.
- `npm run db:migrate` (`prisma migrate dev`): buat migrasi baru setelah mengubah skema. Prisma 7 tidak otomatis generate atau seed sesudahnya; jalankan `npm run db:generate` lalu `npm run db:seed` bila perlu.
- `npm run db:deploy`: terapkan migrasi yang ada (dipakai di README setup).
- `npm run db:seed`: `tsx prisma/seed.ts`, idempotent.
- `npm run db:reset`: hapus semua data. Prisma menolak perintah ini dari AI agent tanpa persetujuan eksplisit user; minta izin dulu.
- Cek Postgres lokal: `"C:\Program Files\PostgreSQL\14\bin\pg_isready.exe" -h localhost -p 5432`.

## Catatan teknis
- Next.js 16.4. API-nya berbeda dari Next versi lama: baca docs di `node_modules/next/dist/docs/` sebelum memakai API Next (lihat AGENTS.md). Middleware di Next 16 bernama `proxy` (`src/proxy.ts`).
- `cacheComponents` dan `partialPrefetching` sengaja dimatikan di `next.config.ts`: semua halaman per-user dan harus cek ulang sesi ke database setiap request (FR-USR-02). Jangan dinyalakan lagi tanpa diskusi.

## Auth (Fase 2)
- `src/lib/session-token.ts`: sign/verify JWT (jose, HS256, 7 hari) berisi `userId` dan `role`. Dipakai proxy dan server.
- `src/lib/session.ts`: set/baca/hapus cookie `pulsaku_session`.
- `src/lib/auth.ts` (DAL): `getCurrentUser()` membaca user dari DB tiap request (dibungkus React `cache`). Role dari DB, bukan dari token. Setiap layout, page, Server Action, dan Route Handler wajib memanggil `requireCustomer()` atau `requireAdmin()`.
- Token sah tapi akun hilang atau nonaktif: DAL redirect ke Route Handler `/keluar` yang menghapus cookie. Tanpa ini terjadi loop redirect, karena proxy hanya memeriksa token.
- `src/proxy.ts` hanya redirect optimistik. Daftar prefix route pelanggan ada di sana; tambahkan prefix baru saat membuat halaman pelanggan baru.
- Server Action auth di `src/app/(auth)/actions.ts`, dipakai form lewat `useActionState`. Pola state form: `{ message?, errors?, values? }`.
- CSS `material-symbols` diimpor di `globals.css` dalam `layer(components)` supaya utilitas ukuran Tailwind (`text-[20px]`) bisa menimpa ukuran default 24px.
- Tailwind v4: token desain ada di `@theme` pada `src/app/globals.css`, bukan `tailwind.config`. Skala radius default v4 sudah sama dengan mockup Stitch (`rounded-lg` 8px, `rounded-xl` 12px). Utilitas tambahan: `card`, `tnum`, `icon-filled`, `font-<token>`.
- Ikon: Material Symbols Outlined dari paket npm `material-symbols` (self-host), dipakai dengan `<span className="material-symbols-outlined">nama_ikon</span>` seperti di mockup.
- `@types/node` ^22 diperlukan oleh Vitest 5.
- Prisma 7.10.1 (tag `latest` di npm adalah 8.0.0-rc, jangan dipakai). Generator `prisma-client` menulis ke `src/generated/prisma` (gitignored, dibuat ulang lewat `postinstall`). Import: `import { prisma } from "@/lib/db"`, tipe/enum dari `@/generated/prisma/client`. URL database ada di `prisma.config.ts`, bukan di `schema.prisma`. Koneksi memakai driver adapter `@prisma/adapter-pg`.
- `package.json` meng-override `effect` ke 3.22.5 untuk menutup advisory ReDoS di dependency CLI Prisma.
- Seed: data master dibuat hanya jika belum ada; transaksi demo Budi hanya jika Budi belum punya transaksi. Transaksi PAID untuk paket punya ActivePackage; hanya paket 20 GB yang masih aktif.
- Script ad-hoc yang memakai top-level await dengan tsx harus berekstensi `.mts`.

## Pelanggan (Fase 3)
- `src/lib/queries/customer.ts`: read model halaman pelanggan, selalu difilter `userId` dari sesi. `pickNumber` memilih nomor dari `?nomor=<id>`, jatuh ke nomor pertama jika id tidak sah atau bukan milik user. Tombol Isi Pulsa/Beli Paket membawa `?nomor=<id>`.
- `src/lib/services/phone-number.ts`: `addPhoneNumber`, `deletePhoneNumber` (cek kepemilikan, transaksi, dan nomor terakhir dalam satu DB transaction dengan `FOR UPDATE`).
- `src/lib/format.ts`: tanggal/jam WIB, `daysUntil`, `formatQuota` (MB ke GB), `percentLeft`, `initials`.
- Komponen bersama: `ui/StatusBadge`, `ui/Modal` (native `<dialog>`, anak hanya dirender saat terbuka sehingga state form reset), `ui/EmptyState`. Utilitas `card-raised` untuk tile pelanggan.
- Server Action profil di `src/app/(customer)/profil/actions.ts`, memakai pola state `{ ok?, message?, errors?, values? }` dan `revalidatePath("/", "layout")` agar navbar ikut diperbarui.

## Transaksi (Fase 4)
- `src/lib/services/transaction.ts`: semua fungsi menerima `invoiceNo`. Opsi `{ userId }` membatasi ke transaksi milik pelanggan; admin (Fase 7) memanggil tanpa `userId`. `payTransaction` tanpa `paymentMethodId` dipakai untuk Konfirmasi admin. Hasil berbentuk `{ ok: true } | { ok: false, message }`; konstanta `ALREADY_PROCESSED`.
- PULSA mengunci baris PhoneNumber dengan `SELECT ... FOR UPDATE` sebelum menghitung `activeUntil`. Urutan invoice: invoice tertinggi hari itu (`nextInvoiceSeq`) + 1, retry sampai 5 kali saat P2002.
- Test service memakai fake Prisma in-memory (`transaction.test.ts`), bukan database.
- Server Action pembelian di `src/app/(customer)/checkout/actions.ts`: `createPurchaseAction` (dipakai beli pulsa dan modal paket), `payAction` (klik ulang yang kena "sudah diproses" diarahkan ke invoice), `cancelAction` (kembali ke `/beli-pulsa` atau `/paket-data` dengan `?nomor=`), `failAction` (hanya jika `NEXT_PUBLIC_DEMO_MODE=true`).
- Read model: `src/lib/queries/catalog.ts`. Checkout dan invoice memakai `getCustomerTransaction(userId, invoiceNo)`; invoice milik orang lain menghasilkan 404.
- Katalog paket: query `kategori=<categoryId>`, `q`, `page`, `nomor`. Tab diambil dari kategori yang punya paket aktif. "Terlaris" = 2 paket aktif dengan transaksi PAID terbanyak.
- Komponen pelanggan bersama di `src/components/customer/`: `PageHeading`, `NumberChoices` (radio chip nomor), `NumberSwitcher` (tiap opsi membawa `href`). Utilitas `option-tile` dan `option-tile-selected` untuk kartu pilihan.
- Cetak invoice: varian `print:` Tailwind dan blok `@media print` di `globals.css`; navbar `print:hidden`.

## Riwayat (Fase 5)
- `/riwayat` memakai query `q` (No. Invoice), `status` (paid/pending/failed/cancelled), `jenis` (pulsa/paket), `dari`/`sampai` (`YYYY-MM-DD`, hari WIB, inklusif), `page`. Nilai tidak sah diabaikan; rentang terbalik ditukar.
- Parser dan pembuat URL filter di `src/lib/validation/history.ts` (`parseHistoryFilter`, `historyHref`); query di `src/lib/queries/history.ts`.
- `src/lib/date-range.ts`: `parseJakartaDay`, `nextJakartaDay`, `toJakartaDayInput`. Pakai untuk filter tanggal admin dan laporan (Fase 7, 8).
- `ui/Pagination` (server component, prop `hrefFor`) dipakai katalog paket dan riwayat.
- Dua empty state: belum punya transaksi sama sekali, dan filter tanpa hasil (dengan tautan Reset).

## Admin produk dan metode pembayaran (Fase 6)
- Service: `src/lib/services/product.ts` (produk dan kategori) dan `src/lib/services/payment-method.ts`. Hasil `AdminResult` = `{ ok: true } | { ok: false, message, field? }`; `field` dipetakan ke error per field. Hapus ditolak jika masih dipakai (cek `_count` di DB transaction, fallback P2003); nama duplikat lewat P2002.
- Zod: `src/lib/validation/product.ts` (`productFormSchema` discriminated union PULSA/PAKET, `toProductData` mengosongkan field yang tidak relevan dan menyimpan kuota dalam MB), `src/lib/validation/payment-method.ts` (`idSchema` umum untuk id dari form/URL).
- Read model admin: `src/lib/queries/admin-catalog.ts`. Daftar produk: query `jenis` (pulsa/paket), `q`, `page`, 10 per halaman; `?pesan=ditambahkan|diperbarui` untuk notifikasi setelah simpan.
- Server Action admin di `src/app/admin/produk/actions.ts` dan `src/app/admin/metode-pembayaran/actions.ts`, semuanya `requireAdmin()` lalu `revalidatePath("/", "layout")`. Pola state `AdminFormState` = `{ ok?, message?, errors?, values? }`.
- Mode edit: input jenis disabled sehingga tidak terkirim; action memakai jenis tersimpan (`getProductType`).
- Komponen admin di `src/components/admin/`: `AdminHeading`, `ActiveToggle` (form submit biasa, jalan tanpa JS), `ConfirmDelete` (dialog konfirmasi + pesan penolakan dari server).
- `ui/Modal` memakai `useId` untuk id judul, aman dipakai banyak dialog di satu halaman.
- Uji HTTP: form produk punya `noValidate`; pakai itu sebagai penanda form, karena sidebar admin juga punya form Server Action (logout).

## Admin transaksi dan pengguna (Fase 7)
- Filter query string: `src/lib/validation/admin.ts` (`parseAdminTransactionFilter`, `adminTransactionsHref`, `parseAdminUserFilter`, `adminUsersHref`, `safeReturnPath`). `/admin/transaksi`: `q` (invoice atau nama pelanggan), `status`, `dari`/`sampai`, `page`, `detail=<invoiceNo>`. `/admin/pengguna`: `q` (nama atau email), `page`, `detail=<userId>`. 10 per halaman.
- Helper bersama di `src/lib/validation/history.ts`: `one`, `parseDateRange`, `parsePage`, `STATUSES`. Pakai untuk laporan Fase 8.
- Read model: `src/lib/queries/admin.ts`. Daftar pengguna hanya role PELANGGAN.
- Drawer detail (`components/admin/Drawer.tsx`) dirender server dari `?detail=`, ditutup lewat link; jalan tanpa JS.
- Ubah status: `updateTransactionStatusAction` (`op` = konfirmasi/gagal/batalkan) memanggil `payTransaction`/`failTransaction`/`cancelTransaction` tanpa `userId`. Hasil lewat `?pesan=`; `back` divalidasi `safeReturnPath` agar tidak bisa redirect ke luar.
- `setCustomerActive` (`services/user.ts`): admin tidak bisa mengubah akunnya sendiri, hanya akun PELANGGAN.
- Jika dev server memberi error `... is not a function` pada export yang jelas ada, cache Turbopack basi: matikan proses `next dev` (cek PID port lewat `netstat -ano`) lalu jalankan ulang.

## Dashboard dan laporan (Fase 8)
- Pendapatan selalu `sum(amount)` transaksi PAID, dikelompokkan per hari WIB dari `createdAt` (bukan `paidAt`), sama dengan filter tanggal `/admin/transaksi`.
- Helper murni di `src/lib/report.ts`: `parseReportRange` (default 7 hari terakhir, rentang terbalik ditukar, maksimal 366 hari), `lastDays`, `thisMonth`, `reportHref`, `bucketByJakartaDay` (hari kosong bernilai 0), `toCsv` (BOM, RFC 4180, menetralkan awalan formula `= + - @`).
- Read model: `src/lib/queries/report.ts` (`getAdminDashboard`, `getSalesReport`, `getProductSales`). Produk terlaris diurutkan jumlah PAID lalu pendapatan.
- `/admin/laporan` memakai query `dari`/`sampai`. Export CSV: Route Handler `/admin/laporan/export?dari=&sampai=` dengan `requireAdmin()`; berisi tabel penjualan per produk plus baris Total.
- Grafik: `components/admin/RevenueChart.tsx` (client, Recharts 3.10.1), varian `line` (dashboard) dan `bar` (laporan). Warna lewat `var(--color-*)` token.
- `formatDayMonth` di `format.ts` untuk label "27 Nov".

## Pemolesan (Fase 9)
- State bersama: `ui/ErrorView` (dipakai `error.tsx` pelanggan dan admin, prop `retry` dari Next 16), `ui/Skeleton` (`PageSkeleton`, `CustomerPageLoading`, `AdminPageLoading`), `app/not-found.tsx`, `app/global-error.tsx` (gaya inline karena globals.css tidak dimuat).
- `loading.tsx` HANYA di halaman yang tidak memanggil `notFound()`. Batas loading membuat halaman di-stream sehingga 404 terkirim dengan status 200. Karena itu dashboard admin ada di `admin/(home)/` dan daftar produk di `admin/produk/(list)/` (route group, URL tidak berubah); checkout, invoice, dan edit produk tanpa loading.
- Utilitas `no-scrollbar` untuk navbar ponsel yang bisa digeser.
- Checklist PRD bagian 11 diuji pada build produksi dengan database kosong terpisah: 11/11 lolos, setup README dari nol berhasil.
- Cookie sesi `secure` di produksi: klien HTTP non-browser (skrip uji) harus mengabaikan flag secure saat memakai http://localhost.
- Dev server Turbopack kadang menyajikan modul atau CSS lama (mis. `... is not a function` pada export yang ada, utilitas Tailwind baru tidak muncul). Hentikan `next dev`, hapus `.next`, jalankan ulang.
