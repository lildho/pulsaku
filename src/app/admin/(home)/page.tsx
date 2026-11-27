import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { type RevenuePoint, RevenueChart } from "@/components/admin/RevenueChart";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { parseJakartaDay } from "@/lib/date-range";
import { formatDayMonth, formatTime } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { getAdminDashboard } from "@/lib/queries/report";
import { reportHref } from "@/lib/report";
import { adminTransactionsHref } from "@/lib/validation/admin";

export const metadata: Metadata = { title: "Dashboard | Admin PulsaKu" };

const count = new Intl.NumberFormat("id-ID");

export default async function AdminDashboardPage() {
  await requireAdmin();
  const { kpi, week, daily, topProducts, latest } = await getAdminDashboard();
  const chart: RevenuePoint[] = daily.map((d) => ({ label: formatDayMonth(parseJakartaDay(d.day)!), revenue: d.revenue, count: d.count }));
  const weekRevenue = daily.reduce((sum, d) => sum + d.revenue, 0);
  const today = daily.at(-1)!;
  const topMax = topProducts[0]?.sold ?? 0;

  return (
    <div className="flex flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Dashboard Utama" }]}
        title="Dashboard Ikhtisar Penjualan"
        description="Pantau performa transaksi, pendapatan harian, dan transaksi yang menunggu pembayaran."
        actions={
          <Link
            href={reportHref("/admin/laporan", week)}
            className="flex items-center gap-space-xs rounded-xl bg-primary-container px-space-lg py-space-sm text-label-lg text-on-primary shadow-card-hover transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              bar_chart
            </span>
            Lihat Laporan
          </Link>
        }
      />

      <section aria-label="Ringkasan" className="grid grid-cols-4 gap-space-md">
        <Kpi label="Total Transaksi" value={count.format(kpi.totalTransactions)} icon="receipt_long" tone="primary" note="Semua status" />
        <Kpi
          label="Total Pendapatan"
          value={formatRupiah(kpi.revenue)}
          icon="account_balance_wallet"
          tone="secondary"
          note={`Dari ${count.format(kpi.paidCount)} transaksi berhasil`}
        />
        <Kpi label="Pengguna Baru" value={count.format(kpi.newCustomers)} icon="person_add" tone="primary" note="Pelanggan, 30 hari terakhir" />
        <Kpi
          label="Transaksi Menunggu"
          value={count.format(kpi.pending)}
          icon="pending_actions"
          tone="secondary"
          note={
            kpi.pending > 0 ? (
              <Link href={adminTransactionsHref({ status: "PENDING", page: 1 })} className="font-semibold text-primary-container hover:underline">
                Proses sekarang
              </Link>
            ) : (
              "Tidak ada yang perlu diproses"
            )
          }
        />
      </section>

      <div className="grid grid-cols-3 gap-space-lg">
        <section className="card col-span-2 flex flex-col gap-space-md p-space-lg" aria-labelledby="chart-title">
          <div className="flex items-start justify-between gap-space-md">
            <div>
              <h2 id="chart-title" className="text-headline-sm text-on-surface">
                Pendapatan 7 Hari Terakhir
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                {chart[0]!.label} - {chart.at(-1)!.label} • total {formatRupiah(weekRevenue)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-label-sm uppercase tracking-wider text-on-surface-variant">Hari ini</p>
              <p className="tnum text-headline-sm font-bold text-primary-container">{formatRupiah(today.revenue)}</p>
            </div>
          </div>
          <RevenueChart data={chart} variant="line" />
        </section>

        <section className="card flex flex-col gap-space-md p-space-lg" aria-labelledby="top-title">
          <div>
            <h2 id="top-title" className="text-headline-sm text-on-surface">
              Produk Terlaris
            </h2>
            <p className="text-body-sm text-on-surface-variant">Paling banyak transaksi berhasil</p>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">Belum ada transaksi berhasil.</p>
          ) : (
            <ol className="flex flex-col gap-space-md">
              {topProducts.map((p, i) => (
                <li key={p.productId} className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-space-sm">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden>
                        {p.type === "PULSA" ? "bolt" : "wifi"}
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-md font-semibold text-on-surface">{p.name}</p>
                      <p className="tnum text-body-sm text-on-surface-variant">
                        {p.sold} terjual • {formatRupiah(p.revenue)}
                      </p>
                    </div>
                    <span className="text-label-md font-bold text-primary-container">#{i + 1}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-container" aria-hidden>
                    <div className="h-full rounded-full bg-primary-container" style={{ width: `${topMax ? (p.sold / topMax) * 100 : 0}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="card overflow-hidden" aria-labelledby="latest-title">
        <div className="flex items-center justify-between p-space-lg pb-space-md">
          <div>
            <h2 id="latest-title" className="text-headline-sm text-on-surface">
              Transaksi Terbaru
            </h2>
            <p className="text-body-sm text-on-surface-variant">Lima transaksi terakhir dari semua pelanggan</p>
          </div>
          <Link href="/admin/transaksi" className="flex items-center gap-1 text-label-lg text-primary-container hover:underline">
            Semua transaksi
            <span className="material-symbols-outlined text-[18px]" aria-hidden>
              arrow_forward
            </span>
          </Link>
        </div>
        {latest.length === 0 ? (
          <div className="p-space-lg pt-0">
            <EmptyState icon="receipt_long" title="Belum ada transaksi" />
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low text-label-md uppercase tracking-wider text-on-surface-variant">
                <th scope="col" className="px-space-md py-3 font-semibold">No. Invoice</th>
                <th scope="col" className="px-space-md py-3 font-semibold">Waktu</th>
                <th scope="col" className="px-space-md py-3 font-semibold">Pelanggan</th>
                <th scope="col" className="px-space-md py-3 font-semibold">Produk</th>
                <th scope="col" className="px-space-md py-3 font-semibold">Metode</th>
                <th scope="col" className="px-space-md py-3 text-right font-semibold">Nominal</th>
                <th scope="col" className="px-space-md py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low text-body-md text-on-surface">
              {latest.map((t) => (
                <tr key={t.invoiceNo} className="transition-colors hover:bg-surface-container-low/50">
                  <td className="px-space-md py-space-md">
                    <Link href={adminTransactionsHref({ page: 1 }, { detail: t.invoiceNo })} className="tnum font-semibold text-primary-container hover:underline">
                      {t.invoiceNo}
                    </Link>
                  </td>
                  <td className="tnum px-space-md py-space-md">
                    {formatDayMonth(t.createdAt)}, {formatTime(t.createdAt)} WIB
                  </td>
                  <td className="px-space-md py-space-md">
                    <p className="font-semibold">{t.user.name}</p>
                    <p className="tnum text-body-sm text-on-surface-variant">{formatPhone(t.phoneNumber.number)}</p>
                  </td>
                  <td className="px-space-md py-space-md">{t.product.name}</td>
                  <td className="px-space-md py-space-md">{t.paymentMethod?.name ?? "-"}</td>
                  <td className="tnum px-space-md py-space-md text-right font-bold">{formatRupiah(t.amount)}</td>
                  <td className="px-space-md py-space-md">
                    <StatusBadge status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function Kpi({
  label,
  value,
  icon,
  tone,
  note,
}: {
  label: string;
  value: string;
  icon: string;
  tone: "primary" | "secondary";
  note: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col gap-space-sm p-space-md">
      <div className="flex items-start justify-between gap-space-sm">
        <p className="text-label-md text-on-surface-variant">{label}</p>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            tone === "primary" ? "bg-primary-fixed text-primary-container" : "bg-secondary-fixed text-on-secondary-fixed-variant"
          }`}
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden>
            {icon}
          </span>
        </span>
      </div>
      <p className="tnum truncate text-headline-md font-bold text-on-surface" title={value}>
        {value}
      </p>
      <p className="text-body-sm text-on-surface-variant">{note}</p>
    </div>
  );
}
