import { Logo } from "@/components/ui/Logo";

// Two-column card from design/masuk_pulsaku and design/daftar_pulsaku.
// The showcase panel keeps the mockup's look; its copy avoids promo,
// cashback and multi-operator claims that are out of scope (PRD).

const highlights = [
  { icon: "bolt", label: "Proses cepat" },
  { icon: "receipt_long", label: "Riwayat transaksi" },
  { icon: "data_usage", label: "Pantau kuota" },
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center p-margin-mobile md:p-margin">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-primary-container/15 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-secondary-container/15 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 h-96 w-96 rounded-full bg-tertiary-fixed-dim/20 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-[1040px] overflow-hidden rounded-2xl border border-white/60 bg-surface-container-lowest/90 shadow-modal backdrop-blur-xl">
        <div className="grid min-h-[640px] grid-cols-1 md:grid-cols-2">
          <div className="flex flex-col justify-between bg-surface-container-lowest p-8 sm:p-10 lg:p-12">
            <div>
              <div className="mb-8">
                <Logo />
              </div>
              {children}
            </div>
            <div className="mt-8 flex w-fit items-center justify-center gap-1.5 self-center rounded-full bg-surface-container-low px-3 py-1 text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[15px] text-tertiary" aria-hidden>
                info
              </span>
              <span>Pembayaran di PulsaKu bersifat simulasi</span>
            </div>
          </div>

          <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-container via-[#0037b0] to-[#00257a] p-8 text-on-primary sm:p-10 md:flex lg:p-12">
            <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-secondary-container/25 blur-3xl" aria-hidden />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-tertiary-fixed-dim/20 blur-3xl" aria-hidden />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-label-sm shadow-sm backdrop-blur-md">
                <span className="material-symbols-outlined icon-filled text-[16px] text-secondary-container" aria-hidden>
                  bolt
                </span>
                Pulsa &amp; Paket Data Prabayar
              </span>
            </div>

            <div className="relative z-10 my-auto flex flex-col items-center py-6" aria-hidden>
              <div className="relative flex aspect-square w-full max-w-[300px] items-center justify-center">
                <div className="absolute inset-6 scale-90 rounded-full bg-secondary-container/20 blur-2xl" />
                <div className="relative flex h-full w-full items-center justify-center rounded-2xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-sm">
                  <span className="material-symbols-outlined icon-filled text-[140px] text-white/90">smartphone</span>
                  <span className="material-symbols-outlined icon-filled absolute top-10 right-10 text-[56px] text-secondary-container">
                    bolt
                  </span>
                  <span className="material-symbols-outlined absolute bottom-12 left-10 text-[48px] text-tertiary-fixed">
                    signal_cellular_alt
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 space-y-4">
              <div>
                <h2 className="text-headline-md font-bold leading-tight tracking-tight">
                  Beli Pulsa &amp; Kuota Tanpa Ribet
                </h2>
                <p className="mt-1.5 text-body-sm leading-relaxed text-on-primary-container">
                  Isi pulsa dan beli paket data untuk nomor milikmu, lalu pantau sisa pulsa, masa aktif, dan kuota
                  dalam satu tempat.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {highlights.map((h) => (
                  <span
                    key={h.label}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-label-sm backdrop-blur-md"
                  >
                    <span className="material-symbols-outlined text-[16px] text-secondary-fixed" aria-hidden>
                      {h.icon}
                    </span>
                    {h.label}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
