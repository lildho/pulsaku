import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { type RevenuePoint, RevenueChart } from "@/components/admin/RevenueChart";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { parseJakartaDay } from "@/lib/date-range";
import { formatDate, formatDayMonth } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { getSalesReport } from "@/lib/queries/report";
import { lastDays, MAX_REPORT_DAYS, parseReportRange, reportHref, thisMonth } from "@/lib/report";

export const metadata: Metadata = { title: "Laporan Penjualan | Admin PulsaKu" };

const count = new Intl.NumberFormat("id-ID");
const field =
  "h-11 w-full rounded-xl bg-surface-container-low px-space-md text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container";

export default async function SalesReportPage({ searchParams }: PageProps<"/admin/laporan">) {
  await requireAdmin();
  const range = parseReportRange(await searchParams);
  const report = await getSalesReport(range);
  const chart: RevenuePoint[] = report.daily.map((d) => ({ label: formatDayMonth(parseJakartaDay(d.day)!), revenue: d.revenue, count: d.count }));
  const peak = report.daily.reduce((best, d) => (d.revenue > best.revenue ? d : best), report.daily[0]!);
  const period = `${formatDate(range.from)} - ${formatDate(parseJakartaDay(range.toInput)!)}`;
  const quick = [
    { label: "7 Hari", range: lastDays(7) },
    { label: "30 Hari", range: lastDays(30) },
    { label: "Bulan Ini", range: thisMonth() },
  ];
  const topSold = Math.max(0, ...report.products.map((p) => p.sold));

  return (
    <div className="flex flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Laporan Penjualan" }]}
        title="Laporan & Analisis Penjualan"
        description="Pendapatan dan volume penjualan dari transaksi berhasil dalam rentang tanggal transaksi."
        actions={
          <a
            href={reportHref("/admin/laporan/export", range)}
            download
            className="flex items-center gap-space-xs rounded-xl bg-surface-container-lowest px-space-lg py-space-sm text-label-lg text-on-surface shadow-card transition-colors hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px] text-tertiary" aria-hidden>
              table_view
            </span>
            Export CSV
          </a>
        }
      />

      <form action="/admin/laporan" aria-label="Rentang laporan" className="card flex items-end gap-space-md p-space-md">
        <div className="w-48">
          <label htmlFor="dari" className="mb-1 block text-label-sm uppercase tracking-wider text-outline">
            Dari tanggal
          </label>
          <input id="dari" name="dari" type="date" defaultValue={range.fromInput} required className={field} />
        </div>
        <div className="w-48">
          <label htmlFor="sampai" className="mb-1 block text-label-sm uppercase tracking-wider text-outline">
            Sampai tanggal
          </label>
          <input id="sampai" name="sampai" type="date" defaultValue={range.toInput} required className={field} />
        </div>
        <div>
          <p className="mb-1 text-label-sm uppercase tracking-wider text-outline">Pilihan cepat</p>
          <nav aria-label="Pilihan cepat" className="flex h-11 items-center rounded-xl bg-surface-container-low p-1">
            {quick.map((q) => {
              const active = q.range.fromInput === range.fromInput && q.range.toInput === range.toInput;
              return (
                <Link
                  key={q.label}
                  href={reportHref("/admin/laporan", q.range)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-space-sm py-1.5 text-label-md ${
                    active ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {q.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <button
          type="submit"
          className="ml-auto flex h-11 items-center gap-space-xs rounded-xl bg-primary-container px-space-lg text-label-lg text-on-primary shadow-card-hover hover:bg-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            filter_alt
          </span>
          Tampilkan
        </button>
      </form>

      {range.clamped && (
        <Alert tone="info">
          Rentang maksimal {MAX_REPORT_DAYS} hari. Laporan menampilkan {MAX_REPORT_DAYS} hari terakhir dari rentang yang dipilih.
        </Alert>
      )}

      <section aria-label="Ringkasan laporan" className="grid grid-cols-3 gap-space-md">
        <Summary label="Total Pendapatan" value={formatRupiah(report.revenue)} icon="payments" />
        <Summary label="Transaksi Berhasil" value={`${count.format(report.count)} Transaksi`} icon="task_alt" />
        <Summary label="Rata-rata per Transaksi" value={formatRupiah(report.average)} icon="query_stats" />
      </section>

      <section className="card flex flex-col gap-space-md p-space-lg" aria-labelledby="trend-title">
        <div className="flex items-start justify-between gap-space-md">
          <div>
            <h2 id="trend-title" className="text-headline-sm text-on-surface">
              Tren Pendapatan Harian
            </h2>
            <p className="text-body-sm text-on-surface-variant">Pendapatan per hari selama periode {period}</p>
          </div>
          {peak.revenue > 0 && (
            <p className="rounded-full bg-secondary-fixed px-space-sm py-1 text-label-sm font-semibold text-on-secondary-fixed-variant">
              Puncak: {formatDayMonth(parseJakartaDay(peak.day)!)} ({formatRupiah(peak.revenue)})
            </p>
          )}
        </div>
        <RevenueChart data={chart} variant="bar" />
      </section>

      <section className="card overflow-hidden" aria-labelledby="products-title">
        <div className="p-space-lg pb-space-md">
          <h2 id="products-title" className="text-headline-sm text-on-surface">
            Penjualan per Produk
          </h2>
          <p className="text-body-sm text-on-surface-variant">Jumlah terjual dan pendapatan tiap produk selama periode {period}</p>
        </div>
        {report.products.length === 0 ? (
          <div className="p-space-lg pt-0">
            <EmptyState icon="bar_chart_off" title="Belum ada penjualan" description="Tidak ada transaksi berhasil pada rentang tanggal ini." />
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low text-label-md uppercase tracking-wider text-on-surface-variant">
                <th scope="col" className="px-space-md py-3 font-semibold">Produk</th>
                <th scope="col" className="px-space-md py-3 font-semibold">Kategori</th>
                <th scope="col" className="px-space-md py-3 text-right font-semibold">Harga Satuan</th>
                <th scope="col" className="px-space-md py-3 font-semibold">Jumlah Terjual</th>
                <th scope="col" className="px-space-md py-3 text-right font-semibold">Pendapatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low text-body-md text-on-surface">
              {report.products.map((p) => (
                <tr key={p.productId} className="transition-colors hover:bg-surface-container-low/50">
                  <td className="px-space-md py-space-md">
                    <p className="font-semibold">{p.name}</p>
                    <p className={`text-body-sm ${p.type === "PULSA" ? "text-secondary" : "text-primary-container"}`}>
                      {p.type === "PULSA" ? "Pulsa" : "Paket Data"}
                    </p>
                  </td>
                  <td className="px-space-md py-space-md">
                    <span className="rounded-md bg-surface-container px-2 py-1 text-label-sm">{p.category}</span>
                  </td>
                  <td className="tnum px-space-md py-space-md text-right">{formatRupiah(p.price)}</td>
                  <td className="px-space-md py-space-md">
                    <p className="tnum">{count.format(p.sold)} terjual</p>
                    <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-surface-container" aria-hidden>
                      <div className="h-full rounded-full bg-primary-container" style={{ width: `${topSold ? (p.sold / topSold) * 100 : 0}%` }} />
                    </div>
                  </td>
                  <td className="tnum px-space-md py-space-md text-right font-bold">{formatRupiah(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-surface-container bg-surface-container-low text-body-md font-bold text-on-surface">
                <th scope="row" colSpan={3} className="px-space-md py-space-sm text-left">
                  Total
                </th>
                <td className="tnum px-space-md py-space-sm">{count.format(report.count)} terjual</td>
                <td className="tnum px-space-md py-space-sm text-right text-primary-container">{formatRupiah(report.revenue)}</td>
              </tr>
            </tfoot>
          </table>
        )}
      </section>
    </div>
  );
}

function Summary({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="card flex items-start justify-between gap-space-md p-space-lg">
      <div className="min-w-0">
        <p className="text-label-md uppercase tracking-wider text-outline">{label}</p>
        <p className="tnum mt-space-sm truncate text-headline-md font-bold text-on-surface" title={value}>
          {value}
        </p>
      </div>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary-container">
        <span className="material-symbols-outlined text-[22px]" aria-hidden>
          {icon}
        </span>
      </span>
    </div>
  );
}
