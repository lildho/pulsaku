import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/customer/PageHeading";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireCustomer } from "@/lib/auth";
import { formatDate, formatTime } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { getTransactionHistory, type HistoryRow } from "@/lib/queries/history";
import { HISTORY_PAGE_SIZE, hasActiveFilter, historyHref, parseHistoryFilter } from "@/lib/validation/history";

export const metadata: Metadata = { title: "Riwayat Transaksi | PulsaKu" };

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "paid", label: "Berhasil" },
  { value: "pending", label: "Menunggu" },
  { value: "failed", label: "Gagal" },
  { value: "cancelled", label: "Dibatalkan" },
];

const TYPE_OPTIONS = [
  { value: "", label: "Semua Jenis" },
  { value: "pulsa", label: "Pulsa" },
  { value: "paket", label: "Paket Data" },
];

const field =
  "h-11 w-full rounded-xl bg-surface-container-low px-space-md text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container";

export default async function HistoryPage({ searchParams }: PageProps<"/riwayat">) {
  const user = await requireCustomer();
  const filter = parseHistoryFilter(await searchParams);
  const { rows, total, ownedTotal, page, pageCount } = await getTransactionHistory(user.id, filter);
  const firstShown = (page - 1) * HISTORY_PAGE_SIZE + 1;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-space-lg px-margin-mobile py-space-lg md:px-margin">
      <PageHeading
        crumbs={[{ label: "Riwayat Transaksi" }]}
        title="Riwayat Transaksi"
        description="Pantau status pembelian pulsa dan paket data Anda."
      />

      {ownedTotal === 0 ? (
        <NoTransactions />
      ) : (
        <>
          <form action="/riwayat" role="search" aria-label="Filter riwayat" className="card-raised p-space-md">
            <div className="grid grid-cols-1 items-end gap-space-sm md:grid-cols-12">
              <div className="md:col-span-3">
                <label htmlFor="q" className="mb-1 block text-label-sm text-on-surface-variant">
                  No. Invoice
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 left-3 flex items-center text-[20px] text-on-surface-variant" aria-hidden>
                    search
                  </span>
                  <input
                    id="q"
                    name="q"
                    type="search"
                    defaultValue={filter.invoice}
                    maxLength={30}
                    placeholder="Cari No. Invoice..."
                    className={`${field} pl-10 uppercase placeholder:normal-case placeholder:text-outline`}
                  />
                </div>
              </div>
              <Select id="status" label="Status" options={STATUS_OPTIONS} value={filter.status?.toLowerCase()} />
              <Select id="jenis" label="Jenis" options={TYPE_OPTIONS} value={filter.type?.toLowerCase()} />
              <div className="md:col-span-2">
                <label htmlFor="dari" className="mb-1 block text-label-sm text-on-surface-variant">
                  Dari tanggal
                </label>
                <input id="dari" name="dari" type="date" defaultValue={filter.fromInput} className={field} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="sampai" className="mb-1 block text-label-sm text-on-surface-variant">
                  Sampai tanggal
                </label>
                <input id="sampai" name="sampai" type="date" defaultValue={filter.toInput} className={field} />
              </div>
              <div className="flex items-center gap-space-sm md:col-span-1 md:flex-col md:items-stretch md:gap-1">
                <button
                  type="submit"
                  className="h-11 flex-1 rounded-xl bg-primary-container px-space-md text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary md:h-9 md:flex-none md:px-0"
                >
                  Terapkan
                </button>
                {hasActiveFilter(filter) && (
                  <Link href="/riwayat" className="text-center text-label-md font-semibold text-primary-container hover:underline">
                    Reset
                  </Link>
                )}
              </div>
            </div>
          </form>

          <section className="card-raised overflow-hidden" aria-label="Daftar transaksi">
            {rows.length === 0 ? (
              <div className="flex flex-col items-center gap-space-sm px-space-lg py-space-xl text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-primary-container">
                  <span className="material-symbols-outlined text-[28px]" aria-hidden>
                    search_off
                  </span>
                </span>
                <p className="text-headline-sm font-bold text-on-surface">Tidak ada transaksi yang cocok</p>
                <p className="max-w-sm text-body-md text-on-surface-variant">Ubah atau reset filter untuk melihat transaksi lainnya.</p>
                <Link href="/riwayat" className="mt-space-xs text-label-lg text-primary-container hover:underline">
                  Reset filter
                </Link>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] border-collapse text-left">
                    <thead>
                      <tr className="bg-surface-container-low text-label-md text-on-surface-variant">
                        <th scope="col" className="px-space-md py-3.5 font-semibold">No. Invoice</th>
                        <th scope="col" className="px-space-md py-3.5 font-semibold">Tanggal</th>
                        <th scope="col" className="px-space-md py-3.5 font-semibold">Produk</th>
                        <th scope="col" className="px-space-md py-3.5 font-semibold">Nomor</th>
                        <th scope="col" className="px-space-md py-3.5 text-right font-semibold">Total</th>
                        <th scope="col" className="px-space-md py-3.5 font-semibold">Status</th>
                        <th scope="col" className="px-space-md py-3.5 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-low text-body-md text-on-surface">
                      {rows.map((row) => (
                        <Row key={row.id} row={row} />
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-col items-center justify-between gap-space-sm bg-surface-container-low/40 px-space-md py-space-sm sm:flex-row">
                  <p className="text-body-sm text-on-surface-variant">
                    Menampilkan{" "}
                    <span className="tnum font-semibold text-on-surface">
                      {firstShown} - {firstShown + rows.length - 1}
                    </span>{" "}
                    dari <span className="tnum font-semibold text-on-surface">{total}</span> transaksi
                  </p>
                  <Pagination page={page} pageCount={pageCount} hrefFor={(n) => historyHref(filter, n)} />
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Select({ id, label, options, value }: { id: string; label: string; options: { value: string; label: string }[]; value?: string }) {
  return (
    <div className="md:col-span-2">
      <label htmlFor={id} className="mb-1 block text-label-sm text-on-surface-variant">
        {label}
      </label>
      <div className="relative">
        <select id={id} name={id} defaultValue={value ?? ""} className={`${field} cursor-pointer appearance-none pr-9`}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 right-3 flex items-center text-[18px] text-on-surface-variant" aria-hidden>
          expand_more
        </span>
      </div>
    </div>
  );
}

function Row({ row }: { row: HistoryRow }) {
  const isPulsa = row.product.type === "PULSA";
  return (
    <tr className="transition-colors hover:bg-surface-container-low/50">
      <td className="tnum px-space-md py-space-md font-semibold text-primary-container">{row.invoiceNo}</td>
      <td className="px-space-md py-space-md text-on-surface-variant">
        <div>{formatDate(row.createdAt)}</div>
        <div className="text-body-sm text-outline">{formatTime(row.createdAt)} WIB</div>
      </td>
      <td className="px-space-md py-space-md">
        <div className="flex items-center gap-space-sm">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary-container">
            <span className="material-symbols-outlined text-[18px]" aria-hidden>
              {isPulsa ? "bolt" : "wifi"}
            </span>
          </span>
          <div>
            <p className="font-semibold">{row.product.name}</p>
            <p className="text-body-sm text-on-surface-variant">
              {isPulsa ? "Pulsa" : `Paket ${row.product.category.name}`} • {isPulsa ? "Masa aktif +" : "Berlaku "}
              {row.product.validityDays} hari
            </p>
          </div>
        </div>
      </td>
      <td className="tnum px-space-md py-space-md">{formatPhone(row.phoneNumber.number)}</td>
      <td className="tnum px-space-md py-space-md text-right font-bold">{formatRupiah(row.amount)}</td>
      <td className="px-space-md py-space-md">
        <StatusBadge status={row.status} />
      </td>
      <td className="px-space-md py-space-md text-right">
        {row.status === "PENDING" ? (
          <Link
            href={`/checkout/${row.invoiceNo}`}
            className="inline-flex items-center rounded-xl bg-primary-container px-space-md py-1.5 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary"
          >
            Bayar
          </Link>
        ) : (
          <Link
            href={`/transaksi/${row.invoiceNo}`}
            aria-label={`Detail ${row.invoiceNo}`}
            className="inline-flex items-center gap-1 rounded-xl bg-surface-container px-space-sm py-1.5 text-label-md font-semibold text-primary-container hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden>
              visibility
            </span>
            Detail
          </Link>
        )}
      </td>
    </tr>
  );
}

/** FR-HIS-03: the user has no transactions at all. */
function NoTransactions() {
  return (
    <section className="card-raised p-space-xl text-center">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <span className="mb-space-md flex h-24 w-24 items-center justify-center rounded-full bg-surface-container text-primary-container">
          <span className="material-symbols-outlined text-[44px]" aria-hidden>
            receipt_long
          </span>
        </span>
        <h2 className="text-headline-md font-bold tracking-tight text-on-surface">Belum Ada Riwayat Transaksi</h2>
        <p className="mt-2 mb-space-lg text-body-md text-on-surface-variant">
          Anda belum melakukan transaksi pembelian pulsa atau paket data. Mulai transaksi pertama Anda sekarang!
        </p>
        <div className="flex w-full flex-col items-center justify-center gap-space-sm sm:flex-row">
          <Link
            href="/beli-pulsa"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container px-space-lg py-2.5 text-label-lg font-semibold text-on-primary shadow-sm sm:w-auto"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden>
              bolt
            </span>
            Beli Pulsa Sekarang
          </Link>
          <Link
            href="/paket-data"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-surface-container px-space-lg py-2.5 text-label-lg font-semibold text-primary-container hover:bg-surface-container-high sm:w-auto"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden>
              signal_cellular_alt
            </span>
            Jelajahi Paket Data
          </Link>
        </div>
      </div>
    </section>
  );
}
