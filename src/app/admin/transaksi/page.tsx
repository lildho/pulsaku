import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { DetailRow, Drawer } from "@/components/admin/Drawer";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatDateTime, formatQuota, formatTime, initials } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { type AdminTransactionDetail, getAdminTransactionDetail, getAdminTransactions } from "@/lib/queries/admin";
import { ADMIN_PAGE_SIZE, adminTransactionsHref, type AdminTransactionFilter, parseAdminTransactionFilter } from "@/lib/validation/admin";
import { one } from "@/lib/validation/history";
import { invoiceNoSchema } from "@/lib/validation/transaction";
import { updateTransactionStatusAction } from "./actions";

export const metadata: Metadata = { title: "Kelola Transaksi | Admin PulsaKu" };

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "pending", label: "Menunggu" },
  { value: "paid", label: "Berhasil" },
  { value: "failed", label: "Gagal" },
  { value: "cancelled", label: "Dibatalkan" },
];

const MESSAGES: Record<string, { tone: "success" | "error"; text: string }> = {
  konfirmasi: { tone: "success", text: "Transaksi dikonfirmasi. Status menjadi Berhasil dan saldo atau paket pelanggan sudah diperbarui." },
  gagal: { tone: "success", text: "Transaksi ditandai Gagal." },
  batalkan: { tone: "success", text: "Transaksi dibatalkan." },
  "sudah-diproses": { tone: "error", text: "Transaksi sudah diproses. Status Berhasil, Gagal, dan Dibatalkan bersifat final." },
  "tidak-ditemukan": { tone: "error", text: "Transaksi tidak ditemukan." },
  "tidak-valid": { tone: "error", text: "Permintaan tidak valid." },
};

const field =
  "h-11 w-full rounded-xl bg-surface-container-low px-space-md text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container";

export default async function AdminTransactionsPage({ searchParams }: PageProps<"/admin/transaksi">) {
  await requireAdmin();
  const params = await searchParams;
  const filter = parseAdminTransactionFilter(params);
  const detailNo = invoiceNoSchema.safeParse(one(params.detail));
  const message = MESSAGES[one(params.pesan) ?? ""];

  const [{ rows, total, page, pageCount }, detail] = await Promise.all([
    getAdminTransactions(filter),
    detailNo.success ? getAdminTransactionDetail(detailNo.data) : Promise.resolve(null),
  ]);
  const current: AdminTransactionFilter = { ...filter, page };
  const firstShown = (page - 1) * ADMIN_PAGE_SIZE + 1;
  const hasFilter = Boolean(filter.status || filter.search || filter.from || filter.to);

  return (
    <div className="flex flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Transaksi" }]}
        title="Manajemen & Riwayat Transaksi"
        description="Pantau semua transaksi pelanggan dan proses transaksi yang masih menunggu pembayaran."
      />

      {message && <Alert tone={message.tone}>{message.text}</Alert>}

      <form action="/admin/transaksi" role="search" aria-label="Filter transaksi" className="card p-space-md">
        <div className="grid grid-cols-12 items-end gap-space-sm">
          <div className="col-span-4">
            <label htmlFor="q" className="mb-1 block text-label-sm text-on-surface-variant">
              Cari
            </label>
            <div className="relative">
              <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 left-3 flex items-center text-[20px] text-on-surface-variant" aria-hidden>
                search
              </span>
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={filter.search}
                maxLength={50}
                placeholder="Nomor invoice atau nama pelanggan"
                className={`${field} pl-10 placeholder:text-outline`}
              />
            </div>
          </div>
          <div className="col-span-2">
            <label htmlFor="status" className="mb-1 block text-label-sm text-on-surface-variant">
              Status
            </label>
            <select id="status" name="status" defaultValue={filter.status?.toLowerCase() ?? ""} className={`${field} cursor-pointer`}>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label htmlFor="dari" className="mb-1 block text-label-sm text-on-surface-variant">
              Dari tanggal
            </label>
            <input id="dari" name="dari" type="date" defaultValue={filter.fromInput} className={field} />
          </div>
          <div className="col-span-2">
            <label htmlFor="sampai" className="mb-1 block text-label-sm text-on-surface-variant">
              Sampai tanggal
            </label>
            <input id="sampai" name="sampai" type="date" defaultValue={filter.toInput} className={field} />
          </div>
          <div className="col-span-2 flex items-center gap-space-sm">
            <button type="submit" className="h-11 flex-1 rounded-xl bg-primary-container text-label-lg text-on-primary shadow-sm hover:bg-primary">
              Terapkan
            </button>
            {hasFilter && (
              <Link href="/admin/transaksi" className="text-label-md font-semibold text-primary-container hover:underline">
                Reset
              </Link>
            )}
          </div>
        </div>
      </form>

      <section className="card overflow-hidden" aria-label="Daftar transaksi">
        {rows.length === 0 ? (
          <div className="p-space-lg">
            <EmptyState
              icon="receipt_long"
              title={hasFilter ? "Tidak ada transaksi yang cocok" : "Belum ada transaksi"}
              description={hasFilter ? "Ubah atau reset filter untuk melihat transaksi lainnya." : undefined}
            />
          </div>
        ) : (
          <>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low text-label-md uppercase tracking-wider text-on-surface-variant">
                  <th scope="col" className="px-space-md py-3 font-semibold">Invoice</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Pelanggan</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Nomor Tujuan</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Produk</th>
                  <th scope="col" className="px-space-md py-3 text-right font-semibold">Total</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Metode</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Status</th>
                  <th scope="col" className="px-space-md py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low text-body-md text-on-surface">
                {rows.map((row) => (
                  <tr key={row.id} className={`transition-colors hover:bg-surface-container-low/50 ${row.invoiceNo === detail?.invoiceNo ? "bg-primary-fixed/30" : ""}`}>
                    <td className="px-space-md py-space-md">
                      <p className="tnum font-semibold text-primary-container">{row.invoiceNo}</p>
                      <p className="text-body-sm text-on-surface-variant">
                        {formatDate(row.createdAt)}, {formatTime(row.createdAt)} WIB
                      </p>
                    </td>
                    <td className="px-space-md py-space-md">
                      <div className="flex items-center gap-space-sm">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-label-md font-bold text-on-primary-fixed-variant">
                          {initials(row.user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{row.user.name}</p>
                          <p className="truncate text-body-sm text-on-surface-variant">{row.user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="tnum px-space-md py-space-md">{formatPhone(row.phoneNumber.number)}</td>
                    <td className="px-space-md py-space-md">
                      <p className="font-semibold">{row.product.name}</p>
                      <p className="text-body-sm text-on-surface-variant">
                        {row.product.type === "PULSA" ? "Pulsa" : `Paket ${row.product.category.name}`}
                      </p>
                    </td>
                    <td className="tnum px-space-md py-space-md text-right font-bold">{formatRupiah(row.amount)}</td>
                    <td className="px-space-md py-space-md">
                      {row.paymentMethod ? (
                        <span className="rounded-md bg-surface-container px-2 py-1 text-label-sm font-semibold">{row.paymentMethod.name}</span>
                      ) : (
                        <span className="text-outline">-</span>
                      )}
                    </td>
                    <td className="px-space-md py-space-md">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-space-md py-space-md text-right">
                      <Link
                        href={adminTransactionsHref(current, { detail: row.invoiceNo })}
                        scroll={false}
                        aria-label={`Detail ${row.invoiceNo}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-space-sm py-1.5 text-label-md font-semibold ${
                          row.status === "PENDING"
                            ? "bg-primary-container text-on-primary hover:bg-primary"
                            : "bg-surface-container text-primary-container hover:bg-surface-container-high"
                        }`}
                      >
                        {row.status === "PENDING" ? "Proses" : "Detail"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between gap-space-sm border-t border-surface-container px-space-md py-space-sm">
              <p className="text-body-sm text-on-surface-variant">
                Menampilkan{" "}
                <span className="tnum font-semibold text-on-surface">
                  {firstShown} - {firstShown + rows.length - 1}
                </span>{" "}
                dari <span className="tnum font-semibold text-on-surface">{total}</span> transaksi
              </p>
              <Pagination page={page} pageCount={pageCount} hrefFor={(n) => adminTransactionsHref(current, { page: n })} />
            </div>
          </>
        )}
      </section>

      {detail && <TransactionDrawer trx={detail} filter={current} />}
    </div>
  );
}

function TransactionDrawer({ trx, filter }: { trx: AdminTransactionDetail; filter: AdminTransactionFilter }) {
  const closeHref = adminTransactionsHref(filter);
  const back = adminTransactionsHref(filter, { detail: trx.invoiceNo });
  const { product } = trx;
  const isPulsa = product.type === "PULSA";

  return (
    <Drawer title="Detail Transaksi" closeHref={closeHref}>
      <div className="flex items-center justify-between">
        <p className="tnum text-headline-sm font-bold text-on-surface">{trx.invoiceNo}</p>
        <StatusBadge status={trx.status} />
      </div>
      <div className="rounded-xl bg-surface-container-low p-space-md">
        <p className="text-label-md text-on-surface-variant">Total Pembayaran</p>
        <p className="tnum text-display-lg-mobile font-extrabold text-primary-container">{formatRupiah(trx.amount)}</p>
      </div>
      <dl className="divide-y divide-surface-container">
        <DetailRow label="Pelanggan">
          <span className="block font-semibold">{trx.user.name}</span>
          <span className="block text-body-sm text-on-surface-variant">{trx.user.email}</span>
        </DetailRow>
        <DetailRow label="Nomor Tujuan">
          <span className="tnum font-semibold">{formatPhone(trx.phoneNumber.number)}</span>
        </DetailRow>
        <DetailRow label="Produk">
          <span className="block font-semibold">{product.name}</span>
          <span className="block text-body-sm text-on-surface-variant">
            {isPulsa
              ? `Pulsa ${formatRupiah(product.nominal ?? 0)} • Masa aktif +${product.validityDays} hari`
              : `Kuota ${formatQuota(product.quotaMb ?? 0)} • Berlaku ${product.validityDays} hari`}
          </span>
        </DetailRow>
        <DetailRow label="Metode">{trx.paymentMethod?.name ?? "-"}</DetailRow>
        <DetailRow label="Dibuat">{formatDateTime(trx.createdAt)} WIB</DetailRow>
        <DetailRow label="Dibayar">{trx.paidAt ? `${formatDateTime(trx.paidAt)} WIB` : "-"}</DetailRow>
        {trx.activePackage && (
          <DetailRow label="Paket Aktif">
            {formatQuota(trx.activePackage.quotaLeftMb)} / {formatQuota(trx.activePackage.quotaTotalMb)}
            <span className="block text-body-sm text-on-surface-variant">s.d. {formatDateTime(trx.activePackage.expiredAt)} WIB</span>
          </DetailRow>
        )}
      </dl>

      {trx.status === "PENDING" ? (
        <div className="flex flex-col gap-space-sm rounded-xl border border-outline-variant p-space-md">
          <p className="text-label-lg text-on-surface">Ubah Status</p>
          <p className="text-body-sm text-on-surface-variant">
            Konfirmasi menjalankan aturan pembayaran yang sama dengan checkout pelanggan:{" "}
            {isPulsa ? "saldo dan masa aktif nomor bertambah." : "paket aktif dibuat untuk nomor tujuan."} Status baru bersifat final.
          </p>
          <StatusButton invoiceNo={trx.invoiceNo} back={back} op="konfirmasi" label="Konfirmasi (Berhasil)" icon="check_circle" tone="primary" />
          <div className="grid grid-cols-2 gap-space-sm">
            <StatusButton invoiceNo={trx.invoiceNo} back={back} op="gagal" label="Tandai Gagal" icon="cancel" tone="danger" />
            <StatusButton invoiceNo={trx.invoiceNo} back={back} op="batalkan" label="Batalkan" icon="block" tone="neutral" />
          </div>
        </div>
      ) : (
        <p className="rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">
          Status transaksi ini sudah final dan tidak dapat diubah.
        </p>
      )}
    </Drawer>
  );
}

const tones = {
  primary: "bg-primary-container text-on-primary hover:bg-primary",
  danger: "bg-error-container text-on-error-container hover:opacity-90",
  neutral: "bg-surface-container text-on-surface hover:bg-surface-container-high",
};

function StatusButton({
  invoiceNo,
  back,
  op,
  label,
  icon,
  tone,
}: {
  invoiceNo: string;
  back: string;
  op: string;
  label: string;
  icon: string;
  tone: keyof typeof tones;
}) {
  return (
    <form action={updateTransactionStatusAction}>
      <input type="hidden" name="invoiceNo" value={invoiceNo} />
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="back" value={back} />
      <button type="submit" className={`flex h-11 w-full items-center justify-center gap-space-xs rounded-lg text-label-lg transition-colors ${tones[tone]}`}>
        <span className="material-symbols-outlined text-[20px]" aria-hidden>
          {icon}
        </span>
        {label}
      </button>
    </form>
  );
}
