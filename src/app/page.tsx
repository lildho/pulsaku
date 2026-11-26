import { formatRupiah } from "@/lib/money";

// Fase 0 placeholder: shows design tokens for visual verification.
// Replaced by role-based redirect in Fase 2 (PRD section 3).

const swatches = [
  { name: "primary", className: "bg-primary text-on-primary" },
  { name: "accent", className: "bg-accent text-on-secondary-fixed" },
  { name: "secondary-container", className: "bg-secondary-container text-on-secondary-container" },
  { name: "tertiary-container", className: "bg-tertiary-container text-on-tertiary" },
  { name: "error", className: "bg-error text-on-error" },
  { name: "surface-container-low", className: "bg-surface-container-low text-on-surface" },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[1200px] px-margin-mobile py-space-xl md:px-margin">
      <header className="mb-space-xl flex items-center gap-space-sm">
        <span className="material-symbols-outlined icon-filled text-primary">cell_tower</span>
        <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">PulsaKu</h1>
      </header>

      <section className="card mb-space-lg p-space-lg">
        <h2 className="text-headline-md mb-space-md">Warna</h2>
        <div className="grid grid-cols-2 gap-space-md sm:grid-cols-3">
          {swatches.map((s) => (
            <div key={s.name} className={`rounded-lg p-space-md text-label-md ${s.className}`}>
              {s.name}
            </div>
          ))}
        </div>
      </section>

      <section className="card mb-space-lg p-space-lg">
        <h2 className="text-headline-md mb-space-md">Tipografi</h2>
        <p className="text-headline-lg">Beli Pulsa & Kuota Tanpa Ribet</p>
        <p className="text-headline-sm">Internet Bulanan 20 GB</p>
        <p className="text-body-lg">Isi ulang pulsa dan paket data untuk nomor milikmu.</p>
        <p className="text-body-md text-on-surface-variant">Masa berlaku 30 hari</p>
        <p className="text-label-sm uppercase text-outline">Label kecil</p>
      </section>

      <section className="grid gap-space-md sm:grid-cols-3">
        {[5000, 50000, 101000].map((price) => (
          <div
            key={price}
            className="card p-space-lg transition-shadow hover:border-primary hover:shadow-card-hover"
          >
            <p className="text-label-md text-on-surface-variant">Harga</p>
            <p className="tnum text-headline-md text-primary">{formatRupiah(price)}</p>
          </div>
        ))}
      </section>

      <div className="mt-space-xl flex flex-wrap gap-space-md">
        <button
          type="button"
          className="h-12 rounded-xl bg-primary px-space-lg text-label-lg text-on-primary"
        >
          Lanjut ke Pembayaran
        </button>
        <button
          type="button"
          className="h-12 rounded-xl border border-[#CBD5E1] bg-white px-space-lg text-label-lg text-[#1E293B]"
        >
          Batalkan
        </button>
        <button
          type="button"
          disabled
          className="h-12 cursor-not-allowed rounded-xl bg-[#E2E8F0] px-space-lg text-label-lg text-[#94A3B8]"
        >
          Nonaktif
        </button>
      </div>
    </main>
  );
}
