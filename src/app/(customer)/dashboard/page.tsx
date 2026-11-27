import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireCustomer } from "@/lib/auth";
import { daysUntil, formatDate, formatDateTime, formatQuota, formatTime, percentLeft } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { getActivePackages, getCustomerNumbers, getRecentTransactions, pickNumber } from "@/lib/queries/customer";
import { NumberSwitcher } from "@/components/customer/NumberSwitcher";

export const metadata: Metadata = { title: "Beranda | PulsaKu" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireCustomer();
  const { nomor } = await searchParams;
  const now = new Date();

  const [numbers, recent] = await Promise.all([getCustomerNumbers(user.id), getRecentTransactions(user.id, 3)]);
  const selected = pickNumber(numbers, nomor);
  const packages = selected ? await getActivePackages(user.id, selected.id, now) : [];
  const firstName = user.name.split(" ")[0];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-space-xl px-margin-mobile py-space-lg md:px-margin">
      <section className="flex flex-col justify-between gap-space-md md:flex-row md:items-center">
        <div className="space-y-space-xs">
          <h1 className="flex items-center gap-space-xs text-headline-lg font-bold tracking-tight text-on-surface md:text-display-lg">
            Halo, {firstName} <span aria-hidden>👋</span>
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Kelola pulsa, kuota, dan pantau paket aktif untuk nomor milikmu.
          </p>
        </div>
        {selected && (
          <NumberSwitcher
            options={numbers.map((n) => ({ id: n.id, label: formatPhone(n.number), href: `/dashboard?nomor=${n.id}` }))}
            selectedId={selected.id}
          />
        )}
      </section>

      {selected ? (
        <>
          <SummaryCards
            numberId={selected.id}
            balance={selected.balance}
            activeUntil={selected.activeUntil}
            packageCount={packages.length}
            now={now}
          />
          <QuickActions numberId={selected.id} />
          <ActivePackages packages={packages} numberId={selected.id} now={now} />
        </>
      ) : (
        <EmptyState
          icon="sim_card"
          title="Belum ada nomor"
          description="Tambahkan nomor milikmu di halaman Profil untuk mulai membeli pulsa dan paket data."
          action={<PrimaryLink href="/profil">Ke Profil</PrimaryLink>}
        />
      )}

      <RecentTransactions transactions={recent} />
    </div>
  );
}

function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-xl bg-primary-container px-space-md py-space-sm text-label-md text-on-primary transition-colors hover:bg-on-primary-fixed-variant"
    >
      {children}
    </Link>
  );
}

function CardHeader({ icon, iconClass, title, status }: { icon: string; iconClass: string; title: string; status: React.ReactNode }) {
  return (
    <div className="flex items-center gap-space-sm">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}>
        <span className="material-symbols-outlined text-[22px]" aria-hidden>
          {icon}
        </span>
      </span>
      <div>
        <p className="text-label-md text-on-surface-variant">{title}</p>
        <div className="mt-0.5">{status}</div>
      </div>
    </div>
  );
}

function SummaryCards({
  numberId,
  balance,
  activeUntil,
  packageCount,
  now,
}: {
  numberId: number;
  balance: number;
  activeUntil: Date;
  packageCount: number;
  now: Date;
}) {
  const daysLeft = daysUntil(activeUntil, now);
  const active = activeUntil > now;
  const tile = "card-raised flex flex-col justify-between p-space-lg transition-all duration-300 hover:-translate-y-1";

  return (
    <section className="grid grid-cols-1 gap-space-md md:grid-cols-3" aria-label="Ringkasan nomor">
      <div className={tile}>
        <div className="flex items-start justify-between">
          <CardHeader
            icon="account_balance_wallet"
            iconClass="bg-primary-container/10 text-primary-container"
            title="Sisa Pulsa"
            status={<span className="text-label-sm font-semibold text-tertiary">Saldo nomor terpilih</span>}
          />
          <Link
            href={`/beli-pulsa?nomor=${numberId}`}
            className="flex items-center gap-1 rounded-xl bg-primary-container px-space-sm py-1 text-label-md text-on-primary transition-colors hover:bg-on-primary-fixed-variant"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden>
              add
            </span>
            Isi Pulsa
          </Link>
        </div>
        <div className="mt-space-lg">
          <p className="tnum text-headline-lg font-bold tracking-tight text-on-surface">{formatRupiah(balance)}</p>
        </div>
      </div>

      <div className={tile}>
        <CardHeader
          icon="event_upcoming"
          iconClass={active ? "bg-tertiary/10 text-tertiary" : "bg-error-container text-error"}
          title="Masa Aktif Kartu"
          status={
            active ? (
              <span className="text-label-sm font-semibold text-tertiary">Aktif ({daysLeft} hari lagi)</span>
            ) : (
              <span className="rounded-full bg-error-container px-2 py-0.5 text-label-sm font-semibold text-on-error-container">
                Tidak aktif
              </span>
            )
          }
        />
        <div className="mt-space-lg">
          <p className="text-headline-lg font-bold tracking-tight text-on-surface">{formatDate(activeUntil)}</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            {active ? `Berakhir pukul ${formatTime(activeUntil)} WIB` : "Isi pulsa untuk memperpanjang masa aktif"}
          </p>
        </div>
      </div>

      <div className={tile}>
        <CardHeader
          icon="inventory_2"
          iconClass="bg-secondary-container/20 text-secondary"
          title="Paket Aktif"
          status={
            <span className="text-label-sm font-semibold text-primary">
              {packageCount > 0 ? "Siap digunakan" : "Belum ada paket"}
            </span>
          }
        />
        <div className="mt-space-lg">
          <p className="text-headline-lg font-bold tracking-tight text-on-surface">{packageCount} Paket Aktif</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">Paket data untuk nomor terpilih</p>
        </div>
      </div>
    </section>
  );
}

function QuickActions({ numberId }: { numberId: number }) {
  return (
    <section className="grid grid-cols-1 gap-space-md md:grid-cols-2" aria-label="Aksi cepat">
      <Link
        href={`/beli-pulsa?nomor=${numberId}`}
        className="group relative flex items-center justify-between overflow-hidden rounded-xl border-b-4 border-[#0037b0] bg-primary-container p-space-lg text-on-primary shadow-[0_12px_28px_-8px_rgba(29,78,216,0.45)] transition-all duration-300 hover:-translate-y-1"
      >
        <span className="pointer-events-none absolute -right-8 -bottom-8 h-36 w-36 rounded-full bg-white/10 blur-xl" aria-hidden />
        <span className="z-10 flex items-center gap-space-md">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
            <span className="material-symbols-outlined icon-filled text-[32px]" aria-hidden>
              bolt
            </span>
          </span>
          <span>
            <span className="block text-headline-md font-bold tracking-tight">Isi Pulsa</span>
            <span className="mt-0.5 block text-body-md text-on-primary-container">Pilih nominal dan bayar dalam beberapa langkah</span>
          </span>
        </span>
        <span className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-1.5">
          <span className="material-symbols-outlined text-[24px]" aria-hidden>
            arrow_forward
          </span>
        </span>
      </Link>

      <Link
        href={`/paket-data?nomor=${numberId}`}
        className="group relative flex items-center justify-between overflow-hidden rounded-xl border-b-4 border-surface-dim bg-gradient-to-r from-surface-container-high to-surface-container-highest p-space-lg text-on-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
      >
        <span className="pointer-events-none absolute -right-6 -bottom-6 h-32 w-32 rounded-full bg-secondary-container/20 blur-xl" aria-hidden />
        <span className="z-10 flex items-center gap-space-md">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
            <span className="material-symbols-outlined text-[32px]" aria-hidden>
              language
            </span>
          </span>
          <span>
            <span className="block text-headline-md font-bold tracking-tight">Beli Paket Data</span>
            <span className="mt-0.5 block text-body-md text-on-surface-variant">Paket harian, mingguan, dan bulanan</span>
          </span>
        </span>
        <span className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest shadow-sm transition-transform group-hover:translate-x-1.5">
          <span className="material-symbols-outlined text-[24px] text-primary-container" aria-hidden>
            arrow_forward
          </span>
        </span>
      </Link>
    </section>
  );
}

type PackageRow = Awaited<ReturnType<typeof getActivePackages>>[number];

function ActivePackages({ packages, numberId, now }: { packages: PackageRow[]; numberId: number; now: Date }) {
  return (
    <section className="space-y-space-md" aria-labelledby="paket-aktif-title">
      <div>
        <h2 id="paket-aktif-title" className="text-headline-md font-bold tracking-tight text-on-surface">
          Paket Aktif &amp; Sisa Kuota
        </h2>
        <p className="text-body-sm text-on-surface-variant">Rincian kuota paket data yang sedang berjalan</p>
      </div>

      {packages.length === 0 ? (
        <EmptyState
          icon="wifi_off"
          title="Belum ada paket aktif"
          description="Nomor ini belum punya paket data yang berjalan."
          action={<PrimaryLink href={`/paket-data?nomor=${numberId}`}>Beli Paket Data</PrimaryLink>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-space-md lg:grid-cols-2">
          {packages.map((pkg) => {
            const percent = percentLeft(pkg.quotaLeftMb, pkg.quotaTotalMb);
            const days = daysUntil(pkg.expiredAt, now);
            return (
              <article key={pkg.id} className="card-raised p-space-lg">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="flex items-center gap-space-sm">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <span className="material-symbols-outlined text-[24px]" aria-hidden>
                        wifi
                      </span>
                    </span>
                    <div>
                      <h3 className="text-body-lg font-bold text-on-surface">{pkg.transaction.product.name}</h3>
                      <p className="text-body-sm text-on-surface-variant">
                        Berakhir {formatDateTime(pkg.expiredAt)} WIB ({days} hari lagi)
                      </p>
                    </div>
                  </div>
                  <span className="whitespace-nowrap rounded-full bg-tertiary/10 px-2 py-0.5 text-label-sm font-semibold text-tertiary">
                    {percent}% Tersisa
                  </span>
                </div>
                <div className="mt-space-lg">
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="tnum text-headline-sm font-bold text-primary-container">{formatQuota(pkg.quotaLeftMb)}</span>
                    <span className="tnum text-body-sm text-on-surface-variant">dari total {formatQuota(pkg.quotaTotalMb)}</span>
                  </div>
                  <div
                    className="h-3 w-full overflow-hidden rounded-full bg-surface-container"
                    role="progressbar"
                    aria-label={`Sisa kuota ${pkg.transaction.product.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                  >
                    <div className="h-full rounded-full bg-primary-container" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

type RecentRow = Awaited<ReturnType<typeof getRecentTransactions>>[number];

function RecentTransactions({ transactions }: { transactions: RecentRow[] }) {
  return (
    <section className="card-raised p-space-lg" aria-labelledby="transaksi-terbaru-title">
      <div className="flex flex-col justify-between gap-space-sm pb-space-md sm:flex-row sm:items-center">
        <div>
          <h2 id="transaksi-terbaru-title" className="text-headline-md font-bold tracking-tight text-on-surface">
            Transaksi Terbaru
          </h2>
          <p className="text-body-sm text-on-surface-variant">Pembelian pulsa dan paket data terakhir kamu</p>
        </div>
        <Link href="/riwayat" className="flex items-center gap-1 text-label-lg text-primary-container hover:underline">
          Lihat Semua Riwayat
          <span className="material-symbols-outlined text-[18px]" aria-hidden>
            arrow_forward
          </span>
        </Link>
      </div>

      {transactions.length === 0 ? (
        <EmptyState icon="receipt_long" title="Belum ada transaksi" description="Transaksi pembelianmu akan muncul di sini." />
      ) : (
        <div className="-mx-space-lg overflow-x-auto px-space-lg">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="bg-surface-container-low/60 text-label-md uppercase tracking-wider text-on-surface-variant">
                <th scope="col" className="rounded-l-lg px-space-md py-space-sm">Layanan</th>
                <th scope="col" className="px-space-md py-space-sm">Nomor</th>
                <th scope="col" className="px-space-md py-space-sm">Waktu</th>
                <th scope="col" className="px-space-md py-space-sm">Metode Bayar</th>
                <th scope="col" className="px-space-md py-space-sm text-right">Total</th>
                <th scope="col" className="rounded-r-lg px-space-md py-space-sm text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((trx) => (
                <tr key={trx.id} className="transition-colors hover:bg-surface-container-low/50">
                  <td className="px-space-md py-space-md">
                    <div className="flex items-center gap-space-sm">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-container/10 text-primary-container">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden>
                          {trx.product.type === "PULSA" ? "bolt" : "wifi"}
                        </span>
                      </span>
                      <div>
                        <p className="text-body-md font-semibold text-on-surface">{trx.product.name}</p>
                        <p className="tnum text-body-sm text-on-surface-variant">{trx.invoiceNo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="tnum px-space-md py-space-md text-body-md text-on-surface">{formatPhone(trx.phoneNumber.number)}</td>
                  <td className="px-space-md py-space-md text-body-sm text-on-surface-variant">{formatDateTime(trx.createdAt)}</td>
                  <td className="px-space-md py-space-md">
                    {trx.paymentMethod ? (
                      <span className="inline-flex items-center rounded-full bg-surface-container px-2.5 py-1 text-label-sm font-medium text-on-surface">
                        {trx.paymentMethod.name}
                      </span>
                    ) : (
                      <span className="text-body-sm text-outline">-</span>
                    )}
                  </td>
                  <td className="tnum px-space-md py-space-md text-right text-body-lg font-bold text-on-surface">
                    {formatRupiah(trx.amount)}
                  </td>
                  <td className="px-space-md py-space-md text-center">
                    <StatusBadge status={trx.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
