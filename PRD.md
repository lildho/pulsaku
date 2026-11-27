# PRD: PulsaKu

Versi 1.0. Dokumen ini adalah sumber kebenaran untuk implementasi. Jika kode dan dokumen berbeda, perbarui dokumen dulu lalu kode.

## 1. Gambaran produk

PulsaKu adalah website beli pulsa dan paket data prabayar dengan dua role: Pelanggan dan Admin. Pembayaran disimulasikan. Konteks, tujuan, dan batasan ada di PROJECT_BRIEF.md.

## 2. Role dan hak akses

| Kemampuan | Pelanggan | Admin |
|---|---|---|
| Register dan login | Ya | Login saja (akun dari seed) |
| Kelola profil sendiri | Ya | Ya |
| Kelola nomor sendiri | Ya | Tidak |
| Dashboard, beli pulsa, beli paket, riwayat sendiri | Ya | Tidak |
| Kelola produk dan kategori | Tidak | Ya |
| Lihat semua transaksi dan ubah status | Tidak | Ya |
| Kelola pengguna | Tidak | Ya |
| Kelola metode pembayaran | Tidak | Ya |
| Dashboard admin dan laporan | Tidak | Ya |

Aturan umum:
- Pelanggan yang membuka URL `/admin/*` diarahkan ke dashboard pelanggan. Admin yang membuka halaman pelanggan diarahkan ke `/admin`.
- Pengecekan role dilakukan di server pada setiap Server Action dan Route Handler, bukan hanya di middleware atau proxy.
- Pelanggan hanya boleh membaca dan mengubah data miliknya sendiri (nomor, transaksi). Akses ke data milik orang lain harus ditolak.

## 3. Peta halaman

Nomor mengikuti urutan mockup Stitch.

| # | Halaman | Route | Role |
|---|---|---|---|
| 1 | Login | `/login` | Publik |
| 2 | Register | `/register` | Publik |
| 3 | Dashboard pelanggan (Beranda) | `/dashboard` | Pelanggan |
| 4 | Beli pulsa | `/beli-pulsa` | Pelanggan |
| 5 | Katalog paket data | `/paket-data` | Pelanggan |
| 6 | Checkout | `/checkout/[invoiceNo]` | Pelanggan |
| 7 | Pembayaran berhasil dan invoice | `/transaksi/[invoiceNo]` | Pelanggan |
| 8 | Riwayat transaksi | `/riwayat` | Pelanggan |
| 9 | Profil dan nomor saya | `/profil` | Pelanggan |
| 10 | Dashboard admin | `/admin` | Admin |
| 11 | Kelola produk | `/admin/produk` | Admin |
| 12 | Form produk (tambah dan edit) | `/admin/produk/baru`, `/admin/produk/[id]/edit` | Admin |
| 13 | Kelola transaksi | `/admin/transaksi` | Admin |
| 14 | Kelola pengguna | `/admin/pengguna` | Admin |
| 15 | Metode pembayaran | `/admin/metode-pembayaran` | Admin |
| 16 | Laporan penjualan | `/admin/laporan` | Admin |

Catatan:
- `/` mengarahkan ke `/dashboard` (pelanggan), `/admin` (admin), atau `/login` (belum login).
- Halaman 7 menampilkan invoice untuk transaksi berstatus apa pun. Pesan "Pembayaran Berhasil" hanya muncul jika status PAID. Tombol "Detail" di riwayat dan di tabel admin memakai halaman ini (versi admin boleh berupa drawer).
- Halaman 6 hanya untuk transaksi PENDING milik pengguna. Jika status bukan PENDING, arahkan ke halaman 7.

## 4. Kebutuhan fungsional

Setiap requirement punya kriteria penerimaan (KP). Kode UC merujuk ke use case di dokumen perancangan.

### 4.1 Autentikasi dan profil (UC-01, UC-02, UC-03, UC-10)

- FR-AUTH-01 Register. Field: nama, email, nomor HP, password, konfirmasi password. KP: email unik; password minimal 8 karakter; konfirmasi harus sama; nomor HP valid dan belum dipakai pengguna lain; sukses membuat User berrole PELANGGAN dan satu PhoneNumber, lalu mengarahkan ke login.
- FR-AUTH-02 Login dengan email dan password untuk kedua role. KP: kredensial salah menampilkan pesan umum "Email atau password salah" tanpa membedakan penyebab; akun nonaktif ditolak dengan pesan khusus; sukses mengarahkan sesuai role.
- FR-AUTH-03 Logout menghapus sesi.
- FR-AUTH-04 Edit nama dan ganti password. KP: ganti password meminta password lama; email tidak dapat diubah pada versi ini.
- FR-AUTH-05 Sesi memakai cookie httpOnly, sameSite lax, secure di produksi, masa berlaku 7 hari.

### 4.2 Nomor milik pelanggan (UC-04)

- FR-NUM-01 Tambah nomor. KP: valid sesuai aturan di bagian 5; unik secara global; nomor baru memiliki saldo 0 dan masa aktif 30 hari dari sekarang.
- FR-NUM-02 Hapus nomor. KP: ditolak jika nomor sudah punya transaksi (pesan: "Nomor memiliki riwayat transaksi dan tidak dapat dihapus"); ditolak jika itu satu-satunya nomor pengguna.
- FR-NUM-03 Daftar nomor menampilkan nomor, sisa pulsa, dan masa aktif.

### 4.3 Dashboard pelanggan (UC-05)

- FR-DASH-01 Pengguna memilih satu nomor lewat dropdown. Pilihan terakhir disimpan di cookie atau query string. Default adalah nomor pertama.
- FR-DASH-02 Kartu Sisa Pulsa, Masa Aktif, dan jumlah Paket Aktif untuk nomor terpilih.
- FR-DASH-03 Daftar Paket Aktif dengan progress bar sisa kuota, nama paket, dan tanggal berakhir. Paket aktif adalah ActivePackage dengan `expiredAt` di masa depan.
- FR-DASH-04 Tiga transaksi terbaru milik pengguna dengan badge status.
- FR-DASH-05 Dua tombol aksi cepat: Isi Pulsa dan Beli Paket Data.

### 4.4 Beli pulsa dan paket data (UC-06, UC-07)

- FR-BUY-01 Halaman beli pulsa menampilkan nominal dari produk bertipe PULSA yang aktif, beserta harga bayar. KP: tombol "Lanjut ke Pembayaran" nonaktif sampai nomor dan nominal dipilih.
- FR-BUY-02 Katalog paket data menampilkan produk bertipe PAKET yang aktif dalam kartu: kuota, nama, masa berlaku, harga. KP: tab kategori (Semua, Harian, Mingguan, Bulanan) dan pencarian nama bekerja; pagination 9 kartu per halaman; label "Terlaris" untuk 1 sampai 2 produk dengan penjualan PAID terbanyak.
- FR-BUY-03 Memilih nomor tujuan: dropdown nomor milik pengguna. Untuk paket data, tombol "Beli" membuka pemilihan nomor lalu lanjut ke checkout.
- FR-BUY-04 "Lanjut ke Pembayaran" membuat Transaction berstatus PENDING dengan `amount` sama dengan `product.price` pada saat itu, lalu mengarahkan ke `/checkout/[invoiceNo]`. KP: produk nonaktif atau nomor bukan milik pengguna ditolak.

### 4.5 Checkout dan pembayaran (UC-08)

- FR-PAY-01 Halaman checkout menampilkan ringkasan (produk, nomor tujuan, harga, total) dan daftar metode pembayaran aktif sebagai radio.
- FR-PAY-02 "Bayar Sekarang" membutuhkan metode terpilih. Sistem memproses pembayaran simulasi dan selalu berhasil, lalu menjalankan aturan PAID (bagian 5) dalam satu database transaction, lalu mengarahkan ke `/transaksi/[invoiceNo]`.
- FR-PAY-03 "Batalkan" mengubah status PENDING menjadi CANCELLED, lalu kembali ke halaman asal.
- FR-PAY-04 Untuk keperluan demo, tampilkan tautan kecil "Simulasi pembayaran gagal" di checkout hanya jika `NEXT_PUBLIC_DEMO_MODE=true`. Tautan ini mengubah status menjadi FAILED.
- FR-PAY-05 Teks "Pembayaran bersifat simulasi" tampil di checkout.
- FR-PAY-06 Pembayaran harus idempotent: klik ganda atau request ulang tidak boleh menambah saldo dua kali.

### 4.6 Invoice dan riwayat (UC-09)

- FR-HIS-01 Halaman invoice menampilkan nomor invoice, tanggal, nomor tujuan, produk, metode pembayaran, total, dan badge status. Tombol: Kembali ke Beranda, Lihat Riwayat, Cetak (window.print dengan stylesheet cetak sederhana).
- FR-HIS-02 Riwayat menampilkan tabel dengan kolom No. Invoice, Tanggal, Produk, Nomor, Total, Status, Aksi. Filter: status, jenis (pulsa atau paket), rentang tanggal, pencarian nomor invoice. Pagination 10 baris, server-side lewat query string.
- FR-HIS-03 Tampilan kosong (empty state) jika tidak ada data.

### 4.7 Admin: dashboard dan laporan (UC-11, UC-16)

- FR-ADM-DASH-01 Kartu KPI: Total Transaksi (semua status), Pendapatan (jumlah `amount` transaksi PAID), Pengguna Baru (role PELANGGAN dalam 30 hari terakhir), Transaksi Menunggu (jumlah PENDING).
- FR-ADM-DASH-02 Grafik garis pendapatan 7 hari terakhir (PAID, per hari Asia/Jakarta, hari tanpa transaksi bernilai 0).
- FR-ADM-DASH-03 Produk Terlaris: lima produk dengan jumlah transaksi PAID terbanyak.
- FR-ADM-DASH-04 Tabel lima transaksi terbaru.
- FR-REP-01 Laporan memfilter rentang tanggal dan hanya menghitung transaksi PAID. Menampilkan Total Pendapatan, Jumlah Transaksi Berhasil, Rata-rata per Transaksi, grafik batang pendapatan per hari, dan tabel penjualan per produk (jumlah terjual, pendapatan). Tanggal yang dipakai adalah tanggal transaksi dibuat (`createdAt`, hari Asia/Jakarta), sama dengan filter tanggal di daftar transaksi admin.
- FR-REP-02 Tombol "Export CSV" mengunduh data tabel penjualan per produk untuk rentang yang sama lewat Route Handler yang hanya bisa diakses admin.

### 4.8 Admin: produk dan kategori (UC-12)

- FR-PRD-01 Daftar produk dengan tab (Semua, Pulsa, Paket Data), pencarian nama, pagination, toggle aktif langsung di tabel.
- FR-PRD-02 Form tambah dan edit. Field: jenis, kategori, nama, nominal (khusus pulsa), kuota dengan satuan MB atau GB (khusus paket), masa berlaku dalam hari, harga jual, status aktif. KP: field yang tidak relevan untuk jenis terpilih disembunyikan dan tidak disimpan; harga dan masa berlaku lebih dari 0; jenis tidak dapat diubah pada mode edit.
- FR-PRD-03 Hapus produk. KP: ditolak jika produk sudah punya transaksi, dengan saran menonaktifkannya.
- FR-PRD-04 Kategori dapat ditambah dan diubah namanya dari halaman produk (dialog sederhana). Kategori tidak dapat dihapus jika masih punya produk.

### 4.9 Admin: transaksi (UC-13)

- FR-TRX-01 Daftar semua transaksi dengan filter status, rentang tanggal, dan pencarian invoice atau nama pelanggan. Pagination 10 baris.
- FR-TRX-02 Aksi ubah status hanya untuk transaksi PENDING: Konfirmasi (menjadi PAID), Gagal (menjadi FAILED), Batalkan (menjadi CANCELLED). Konfirmasi menjalankan aturan PAID yang sama dengan pembayaran pelanggan. Status PAID, FAILED, dan CANCELLED bersifat final.
- FR-TRX-03 Detail transaksi tampil di drawer sisi kanan.

### 4.10 Admin: pengguna (UC-14)

- FR-USR-01 Daftar pelanggan dengan pencarian nama atau email, jumlah nomor, tanggal daftar, dan toggle Aktif atau Nonaktif.
- FR-USR-02 Admin tidak dapat menonaktifkan dirinya sendiri. Pengguna nonaktif tidak dapat login dan sesi yang sedang berjalan ditolak pada request berikutnya.
- FR-USR-03 Detail pengguna menampilkan nomor dan beberapa transaksi terakhir (dialog atau halaman sederhana).

### 4.11 Admin: metode pembayaran (UC-15)

- FR-PM-01 CRUD metode pembayaran dengan toggle aktif. Hapus ditolak jika metode sudah dipakai transaksi.
- FR-PM-02 Hanya metode aktif yang tampil di checkout.

## 5. Aturan bisnis

1. Uang: Int rupiah. Format tampilan "Rp 50.000" memakai `Intl.NumberFormat("id-ID")`.
2. Format nomor: normalisasi awalan `+62` atau `62` menjadi `0`. Nomor valid jika diawali `08` dan panjangnya 10 sampai 13 digit angka.
3. Status transaksi: PENDING, PAID, FAILED, CANCELLED. Transisi yang sah hanya PENDING ke salah satu dari tiga lainnya. Status final tidak bisa diubah.
4. Efek status PAID (dalam satu database transaction):
   - Update transaksi dari PENDING ke PAID dengan `updateMany` yang memfilter `status = PENDING`. Jika jumlah baris yang berubah adalah 0, batalkan dan kembalikan error "Transaksi sudah diproses". Ini menjamin idempotensi.
   - Set `paidAt` ke waktu sekarang. Set `paymentMethodId` jika disediakan.
   - Produk PULSA: `phoneNumber.balance += product.nominal`; `phoneNumber.activeUntil = max(sekarang, activeUntil) + product.validityDays hari`.
   - Produk PAKET: buat ActivePackage dengan `quotaTotalMb = quotaLeftMb = product.quotaMb`, `activatedAt = sekarang`, `expiredAt = sekarang + product.validityDays hari`.
5. Untuk produk PULSA, `validityDays` berarti tambahan masa aktif kartu. Untuk produk PAKET, berarti masa berlaku paket.
6. Nomor invoice: `INV-YYYYMMDD-NNNN`, tanggal memakai zona Asia/Jakarta, NNNN urut per hari mulai 0001. Dibuat di dalam database transaction dan diulang jika terjadi bentrok unik.
7. `Transaction.amount` adalah salinan harga saat transaksi dibuat. Perubahan harga produk tidak mengubah transaksi lama.
8. Paket aktif adalah ActivePackage dengan `expiredAt > sekarang`. Pembelian paket yang sama dua kali menghasilkan dua ActivePackage terpisah.
9. Transaksi PENDING tidak punya batas waktu otomatis pada versi ini.
10. Produk nonaktif tidak muncul di katalog dan tidak dapat dibeli, tetapi tetap tampil di riwayat.
11. Kolom `paymentMethodId` pada Transaction boleh kosong. Transaksi dibuat sebelum metode dipilih, sesuai activity diagram.

## 6. Model data

Sesuai ERD, dengan dua penyesuaian: `paymentMethodId` nullable, dan tipe enum dipakai untuk role, jenis produk, dan status. Konfigurasi generator dan datasource mengikuti dokumentasi Prisma versi terbaru yang terpasang.

```prisma
enum Role {
  PELANGGAN
  ADMIN
}

enum ProductType {
  PULSA
  PAKET
}

enum TransactionStatus {
  PENDING
  PAID
  FAILED
  CANCELLED
}

model User {
  id           Int           @id @default(autoincrement())
  name         String
  email        String        @unique
  passwordHash String
  role         Role          @default(PELANGGAN)
  isActive     Boolean       @default(true)
  createdAt    DateTime      @default(now())
  phoneNumbers PhoneNumber[]
  transactions Transaction[]
}

model PhoneNumber {
  id             Int             @id @default(autoincrement())
  userId         Int
  number         String          @unique
  balance        Int             @default(0)
  activeUntil    DateTime
  createdAt      DateTime        @default(now())
  user           User            @relation(fields: [userId], references: [id])
  transactions   Transaction[]
  activePackages ActivePackage[]

  @@index([userId])
}

model ProductCategory {
  id       Int       @id @default(autoincrement())
  name     String    @unique
  products Product[]
}

model Product {
  id           Int             @id @default(autoincrement())
  categoryId   Int
  type         ProductType
  name         String
  nominal      Int?
  quotaMb      Int?
  validityDays Int
  price        Int
  isActive     Boolean         @default(true)
  createdAt    DateTime        @default(now())
  category     ProductCategory @relation(fields: [categoryId], references: [id])
  transactions Transaction[]

  @@index([type, isActive])
}

model PaymentMethod {
  id           Int           @id @default(autoincrement())
  name         String        @unique
  isActive     Boolean       @default(true)
  transactions Transaction[]
}

model Transaction {
  id              Int               @id @default(autoincrement())
  invoiceNo       String            @unique
  userId          Int
  phoneNumberId   Int
  productId       Int
  paymentMethodId Int?
  amount          Int
  status          TransactionStatus @default(PENDING)
  createdAt       DateTime          @default(now())
  paidAt          DateTime?
  user            User              @relation(fields: [userId], references: [id])
  phoneNumber     PhoneNumber       @relation(fields: [phoneNumberId], references: [id])
  product         Product           @relation(fields: [productId], references: [id])
  paymentMethod   PaymentMethod?    @relation(fields: [paymentMethodId], references: [id])
  activePackage   ActivePackage?

  @@index([userId, createdAt])
  @@index([status, createdAt])
}

model ActivePackage {
  id            Int         @id @default(autoincrement())
  phoneNumberId Int
  transactionId Int         @unique
  quotaTotalMb  Int
  quotaLeftMb   Int
  activatedAt   DateTime
  expiredAt     DateTime
  phoneNumber   PhoneNumber @relation(fields: [phoneNumberId], references: [id])
  transaction   Transaction @relation(fields: [transactionId], references: [id])

  @@index([phoneNumberId, expiredAt])
}
```

Relasi tidak memakai cascade delete. Penghapusan data yang sudah dipakai ditolak lewat aturan di bagian 4.

## 7. Data seed

Seed harus idempotent (aman dijalankan berulang).

Akun (hanya untuk pengembangan dan demo):
- Admin: `admin@pulsaku.test`, password `Admin123!`
- Pelanggan: `budi@pulsaku.test`, password `Budi123!`, nomor `081234567890` (saldo 45000, masa aktif 30 hari dari sekarang)
- Pelanggan kedua: `sari@pulsaku.test`, password `Sari123!`, nomor `082111222333`

Kategori: Pulsa, Harian, Mingguan, Bulanan.

Pulsa (nominal, harga bayar, tambahan masa aktif hari), semuanya data dummy:
- 5.000, 6.000, 3
- 10.000, 11.000, 7
- 20.000, 21.000, 15
- 25.000, 26.000, 20
- 50.000, 51.000, 30
- 100.000, 101.000, 60

Paket data (nama, kuota, masa berlaku, harga), semuanya data dummy:
- Harian: "Internet Harian 1 GB", 1 GB, 1 hari, 5.000; "Internet Harian 3 GB", 3 GB, 1 hari, 9.000
- Mingguan: "Internet Mingguan 5 GB", 5 GB, 7 hari, 25.000; "Internet Mingguan 10 GB", 10 GB, 7 hari, 40.000
- Bulanan: "Internet Bulanan 10 GB", 10 GB, 30 hari, 55.000; "Internet Bulanan 20 GB", 20 GB, 30 hari, 85.000; "Internet Bulanan 50 GB", 50 GB, 30 hari, 150.000

Satu GB sama dengan 1024 MB.

Metode pembayaran: Transfer Virtual Account, E-Wallet, QRIS (semua aktif).

Data demo: untuk akun Budi, buat satu ActivePackage "Internet Bulanan 20 GB" dengan sisa 12.7 GB (13000 MB), dan 8 sampai 10 transaksi dengan campuran status dan tanggal dalam 14 hari terakhir, supaya grafik dan riwayat tidak kosong.

## 8. Struktur kode yang disarankan

```
prisma/            schema.prisma, seed.ts
src/app/           route (sesuai peta halaman)
src/lib/           db.ts, session.ts, auth.ts, money.ts, phone.ts, invoice.ts
src/lib/services/  transaction.ts (createTransaction, payTransaction, cancelTransaction, failTransaction)
src/lib/validation/ skema Zod
src/components/    ui/, layout/, customer/, admin/
design/            export Stitch per halaman
```

Logika bisnis (aturan PAID, nomor invoice, normalisasi nomor) berada di `src/lib` dan diuji dengan Vitest. Halaman dan Server Action hanya memanggil fungsi tersebut.

## 9. Kebutuhan non-fungsional

- Tampilan mengikuti mockup Stitch. Token desain: primary `#1D4ED8`, accent `#F59E0B`, latar `#F8FAFC`, kartu putih dengan radius 12px dan bayangan tipis, font Inter. Semua teks UI Bahasa Indonesia.
- Desktop first. Halaman pelanggan tetap dapat dipakai di lebar tablet dan ponsel.
- Setiap daftar punya tampilan loading, kosong, dan error. Setiap form menampilkan pesan validasi per field.
- Keamanan: password di-hash dengan bcryptjs, input divalidasi dengan Zod di server, cek role dan kepemilikan data di server, tidak ada rahasia di repo, `.env.example` disediakan.
- Pagination dan filter dilakukan di server lewat query string.
- Waktu ditampilkan dalam Asia/Jakarta dengan format Indonesia.
- Aksesibilitas dasar: label pada input, kontras cukup, fokus keyboard terlihat.
- README memuat langkah setup: prasyarat (Node.js 22 LTS dan PostgreSQL 14+ terpasang lokal), buat database, isi `.env`, install dependensi, migrate, seed, dev, dan daftar akun demo.

## 10. Fase pengerjaan

Kerjakan berurutan. Setiap fase berakhir dengan aplikasi yang bisa dijalankan dan satu commit.

Fase 0: Fondasi. Inisialisasi Next.js, Tailwind, token desain, font, layout dasar, koneksi PostgreSQL lokal, `.env.example`. Selesai jika halaman kosong tampil dengan font dan warna yang benar.

Fase 1: Database. Skema Prisma, migrasi, seed lengkap. Selesai jika `migrate` dan `seed` berjalan dari database kosong dan data sesuai bagian 7.

Fase 2: Autentikasi dan layout. Register, login, logout, sesi, guard role, layout pelanggan (navbar) dan layout admin (sidebar). Halaman 1, 2. Selesai jika pelanggan dan admin masuk ke area masing-masing dan saling terblokir.

Fase 3: Nomor dan dashboard pelanggan. Halaman 3 dan 9 (profil dan nomor). Selesai jika FR-NUM dan FR-DASH terpenuhi.

Fase 4: Inti transaksi. Fungsi `createTransaction`, `payTransaction`, `cancelTransaction`, `failTransaction` beserta unit test. Halaman 4, 5, 6, 7. Selesai jika beli pulsa dan beli paket dari awal sampai invoice mengubah saldo, masa aktif, atau paket dengan benar, dan klik bayar dua kali tidak menggandakan efek.

Fase 5: Riwayat. Halaman 8 dengan filter dan pagination. Selesai jika FR-HIS terpenuhi.

Fase 6: Admin produk dan metode pembayaran. Halaman 11, 12, 15. Selesai jika produk baru langsung muncul di katalog pelanggan dan produk nonaktif hilang dari katalog.

Fase 7: Admin transaksi dan pengguna. Halaman 13, 14. Selesai jika Konfirmasi dari admin memberi efek sama dengan pembayaran pelanggan, dan pengguna nonaktif tidak bisa login.

Fase 8: Admin dashboard dan laporan. Halaman 10, 16 beserta export CSV. Selesai jika angka KPI dan laporan cocok dengan data transaksi PAID.

Fase 9: Pemolesan. Empty, loading, dan error state, responsivitas, cek konsistensi dengan mockup, perbaiki README, jalankan seluruh checklist uji di bagian 11.

Fitur opsional hanya setelah fase 9: simulasi pemakaian kuota, promo, beli untuk nomor lain.

## 11. Checklist uji penerimaan

1. Register pelanggan baru, login, dan nomor baru muncul dengan saldo 0.
2. Beli pulsa 10.000 untuk nomor Budi: saldo bertambah 10.000, masa aktif bertambah 7 hari, status PAID, invoice benar.
3. Beli paket Bulanan 20 GB: muncul di Paket Aktif dengan kuota penuh dan tanggal berakhir 30 hari ke depan.
4. Klik "Bayar Sekarang" dua kali cepat: saldo atau paket hanya bertambah sekali.
5. Batalkan di checkout: status CANCELLED dan saldo tidak berubah.
6. Pelanggan membuka `/admin`: ditolak. Pelanggan membuka invoice milik pengguna lain: ditolak.
7. Admin menambah produk: muncul di katalog. Admin menonaktifkan: hilang dari katalog.
8. Admin menghapus produk yang sudah punya transaksi: ditolak.
9. Admin mengonfirmasi transaksi PENDING: efek sama dengan pembayaran pelanggan. Transaksi PAID tidak bisa diubah lagi.
10. Admin menonaktifkan pelanggan: pelanggan tidak bisa login dan sesinya ditolak.
11. Laporan untuk rentang tanggal tertentu cocok dengan jumlah transaksi PAID di tabel transaksi, dan CSV berisi angka yang sama.
12. Aplikasi berjalan dari nol memakai langkah di README.

## 12. Keputusan terbuka

- Stack final bila dosen mewajibkan teknologi tertentu.
- Apakah dosen memerlukan fitur yang belum ada di ruang lingkup, misalnya promo atau poin.
- Platform deploy. Tidak wajib untuk ujian, cukup demo lokal.

---

## Lampiran A: isi CLAUDE.md yang disarankan

```markdown
# PulsaKu

Website beli pulsa dan paket data. Baca PROJECT_BRIEF.md dan PRD.md sebelum mengubah kode. PRD.md adalah sumber kebenaran.

## Stack
Next.js App Router + TypeScript, Tailwind, Prisma + PostgreSQL, Zod, jose + bcryptjs, Recharts, Vitest.

## Aturan
- Semua teks UI dalam Bahasa Indonesia. Nama kode (variabel, fungsi, tabel) dalam Bahasa Inggris.
- Tampilan harus mengikuti aset di design/. Lihat screenshot dan kode HTML di folder halaman terkait sebelum membuat UI.
- Uang adalah Int rupiah. Format lewat src/lib/money.ts.
- Logika bisnis ada di src/lib, bukan di komponen. Aturan PAID hanya boleh ada satu implementasi (src/lib/services/transaction.ts).
- Cek role dan kepemilikan data di server pada setiap Server Action dan Route Handler.
- Validasi input dengan Zod di server.
- Jangan menambah fitur di luar PRD. Jika perlu, tanyakan dulu.
- Kerjakan satu fase PRD per sesi. Jalankan lint, typecheck, dan test sebelum menyatakan fase selesai.

## Perintah
Isi setelah Fase 0: install, dev, migrate, seed, test.
```

## Lampiran B: prompt awal untuk Claude Code

```
Baca PROJECT_BRIEF.md, PRD.md, dan CLAUDE.md. Lihat isi folder design/.
Kita mengerjakan PRD per fase. Mulai dari Fase 0.
Sebelum menulis kode, tulis rencana singkat: file yang akan dibuat, perintah yang akan dijalankan, dan hal yang masih ambigu di PRD. Tunggu persetujuan saya.
Setelah disetujui, kerjakan, jalankan aplikasinya, verifikasi kriteria selesai fase, lalu ringkas hasilnya. Jangan lanjut ke fase berikutnya sebelum saya minta.
```

Untuk fase berikutnya, ganti kalimat pertama dengan: "Lanjut ke Fase N. Ikuti halaman terkait di design/ untuk tampilan."
