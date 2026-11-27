import Link from "next/link";

export const metadata = { title: "Halaman tidak ditemukan | PulsaKu" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-space-sm bg-surface px-margin py-space-xl text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-primary-container">
        <span className="material-symbols-outlined text-[30px]" aria-hidden>
          search_off
        </span>
      </span>
      <p className="tnum text-label-lg text-primary-container">404</p>
      <h1 className="text-headline-md text-on-surface">Halaman tidak ditemukan</h1>
      <p className="max-w-md text-body-md text-on-surface-variant">
        Alamat yang dibuka tidak ada, sudah dihapus, atau bukan milik akun Anda.
      </p>
      <Link href="/" className="mt-space-sm flex h-11 items-center rounded-xl bg-primary-container px-space-lg text-label-lg text-on-primary hover:bg-primary">
        Kembali ke Beranda
      </Link>
    </main>
  );
}
