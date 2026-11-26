# Project Brief: PulsaKu

Website pembelian pulsa dan paket data prabayar. Nama "PulsaKu" adalah placeholder dan boleh diganti.

## 1. Ringkasan

PulsaKu adalah aplikasi web sederhana untuk membeli pulsa dan paket data. Alurnya terinspirasi dari aplikasi My Telkomsel, tetapi hanya mengambil fitur inti: beli pulsa, beli paket data, cek saldo dan kuota, dan lihat riwayat transaksi. PulsaKu bukan produk Telkomsel dan tidak memakai logo, nama, atau identitas visual Telkomsel.

Proyek ini dikerjakan sebagai tugas ujian. Aplikasi harus berjalan, mudah didemokan, dan sesuai dengan dokumen perancangan yang sudah dibuat (ERD, class diagram, activity diagram, mockup UI).

## 2. Tujuan

1. Pelanggan dapat membeli pulsa dan paket data untuk nomor miliknya, lalu melihat sisa pulsa, masa aktif, paket aktif, dan riwayat transaksi.
2. Admin dapat mengelola produk, memantau dan mengubah status transaksi, mengelola pengguna dan metode pembayaran, dan melihat laporan penjualan.
3. Seluruh deliverable ujian konsisten satu sama lain: kode, ERD, class diagram, activity diagram, dan mockup mengacu pada rancangan yang sama.

## 3. Ruang lingkup

Termasuk (in scope):
- Register, login, logout, edit profil, ganti password.
- Dua role saja: Pelanggan dan Admin.
- Kelola nomor milik sendiri (tambah, hapus).
- Dashboard pelanggan: sisa pulsa, masa aktif, paket aktif beserta sisa kuota, transaksi terbaru.
- Beli pulsa dan beli paket data, checkout, pembayaran simulasi, invoice.
- Riwayat transaksi dengan filter dan pagination.
- Admin: dashboard, CRUD produk dan kategori, kelola transaksi, kelola pengguna, kelola metode pembayaran, laporan penjualan dengan export CSV.

Tidak termasuk (out of scope):
- Payment gateway sungguhan. Pembayaran disimulasikan.
- Integrasi ke jaringan operator. Saldo dan kuota hanya angka di database.
- OTP SMS, login sosial, lupa password lewat email.
- Beli untuk nomor orang lain, promo, poin, voucher, bayar paket memakai pulsa.
- Pemakaian kuota nyata. Sisa kuota tidak berkurang kecuali lewat data seed.
- Aplikasi mobile native.

## 4. Pengguna dan role

- Pelanggan: mendaftar sendiri, memiliki satu atau lebih nomor, membeli produk untuk nomor miliknya.
- Admin: dibuat lewat seed, tidak ada pendaftaran admin dari UI.

## 5. Status deliverable

| Deliverable | Status |
|---|---|
| ERD (7 entitas) | Selesai |
| Class diagram | Selesai |
| Activity diagram (beli pulsa/paket, login) | Selesai |
| Mockup UI Google Stitch (16 halaman) | Selesai |
| Project brief dan PRD | Dokumen ini dan PRD.md |
| Aplikasi berjalan | Belum, dikerjakan dengan Claude Code |

## 6. Asumsi dan batasan

- Semua harga, kuota, dan masa berlaku produk adalah data dummy untuk demo, bukan harga resmi operator.
- Nilai uang disimpan sebagai bilangan bulat rupiah. Tidak memakai float.
- Waktu disimpan dalam UTC dan ditampilkan dalam Asia/Jakarta.
- Satu nomor hanya boleh dimiliki satu pengguna.
- Satu pengembang, waktu terbatas. Prioritas: alur inti beli pulsa dan paket harus selesai dan stabil sebelum fitur admin pelengkap.

## 7. Tech stack (rekomendasi)

- Next.js (App Router) dengan TypeScript, versi stabil terbaru. Satu codebase untuk UI dan backend.
- Tailwind CSS. Font Inter lewat next/font.
- PostgreSQL dengan Prisma ORM. Database memakai PostgreSQL 14+ yang terpasang lokal (tanpa Docker), supaya mudah dijalankan di laptop Windows lain. Untuk deploy bisa memakai Postgres terkelola.
- Validasi dengan Zod. Mutasi lewat Server Actions, export CSV lewat Route Handler.
- Autentikasi sendiri: bcryptjs untuk hash password, sesi lewat cookie httpOnly bertanda tangan (library jose). Tidak memakai layanan eksternal.
- Recharts untuk grafik admin.
- Vitest untuk unit test logika bisnis.

Alasan: stack ini sudah dikenal Claude Code dengan baik, tidak butuh layanan pihak ketiga, dan Postgres sesuai dengan stack yang sudah dipakai di proyek lain. Jika dosen mewajibkan stack lain (misalnya Laravel), PRD.md tetap berlaku karena requirement, model data, dan aturan bisnisnya tidak bergantung pada framework.

## 8. Kriteria sukses

1. Pelanggan dapat menyelesaikan alur beli pulsa dan beli paket data dari login sampai invoice tanpa error.
2. Setelah pembayaran berhasil, saldo, masa aktif, atau paket aktif berubah sesuai aturan bisnis di PRD.
3. Admin dapat mengubah status transaksi pending, dan perubahan itu berdampak benar pada saldo atau paket.
4. Pelanggan tidak dapat mengakses halaman admin, dan tidak dapat melihat data pelanggan lain.
5. Tampilan mengikuti mockup Stitch.
6. Aplikasi dapat dijalankan dari nol dengan perintah yang tertulis di README (install, migrate, seed, dev).

## 9. Risiko

| Risiko | Mitigasi |
|---|---|
| Scope melebar ke fitur opsional | Kerjakan fase berurutan sesuai PRD. Fitur opsional hanya setelah semua fase wajib selesai. |
| Saldo atau paket ganda karena klik bayar dua kali | Pembayaran memakai database transaction dan hanya memproses transaksi berstatus PENDING. |
| Kode hasil vibe coding tidak konsisten dengan desain | Simpan aset Stitch di folder design/, tulis CLAUDE.md, review per fase. |
| Data dummy terlihat tidak masuk akal saat demo | Gunakan seed yang sudah ditentukan di PRD. |
| SQLite atau penyimpanan lokal tidak jalan saat deploy serverless | Memakai PostgreSQL sejak awal. |

## 10. Cara kerja dengan Claude Code

1. Buat repo kosong. Taruh PROJECT_BRIEF.md dan PRD.md di root, dan folder design/ berisi hasil export Stitch.
2. Salin isi Lampiran A di PRD.md menjadi CLAUDE.md.
3. Jalankan Claude Code dan mulai dari prompt awal di Lampiran B.
4. Kerjakan satu fase per sesi. Di akhir tiap fase: jalankan aplikasi, cek kriteria selesai fase, lalu commit.
5. Jika ada keputusan baru, perbarui PRD.md terlebih dahulu supaya kode, dokumen, dan diagram tetap sinkron.
