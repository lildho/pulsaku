import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/customer/PageHeading";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { TransactionStatus } from "@/generated/prisma/client";
import { requireCustomer } from "@/lib/auth";
import { formatDate, formatDateTime, formatQuota } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { type CustomerTransaction, getCustomerTransaction } from "@/lib/queries/catalog";
import { invoiceNoSchema } from "@/lib/validation/transaction";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = { title: "Invoice | PulsaKu" };

// Page 7 shows the invoice for any status; "Pembayaran Berhasil" only for PAID.
const HEADERS: Record<TransactionStatus, { icon: string; title: string; text: string; ring: string }> = {
  PAID: {
    icon: "check_circle",
    title: "Pembayaran Berhasil!",
    text: "Terima kasih! Pesanan Anda telah berhasil diproses.",
    ring: "bg-tertiary-container text-on-primary ring-tertiary-fixed/40",
  },
  PENDING: {
    icon: "schedule",
    title: "Menunggu Pembayaran",
    text: "Transaksi ini belum dibayar. Selesaikan pembayaran untuk memproses pesanan.",
    ring: "bg-secondary-container text-on-secondary-container ring-secondary-fixed/60",
  },
  FAILED: {
    icon: "cancel",
    title: "Pembayaran Gagal",
    text: "Pembayaran untuk transaksi ini gagal diproses. Saldo dan paket tidak berubah.",
    ring: "bg-error text-on-error ring-error-container",
  },
  CANCELLED: {
    icon: "block",
    title: "Transaksi Dibatalkan",
    text: "Transaksi ini telah dibatalkan. Saldo dan paket tidak berubah.",
    ring: "bg-outline text-on-primary ring-surface-container-high",
  },
};

export default async function InvoicePage({ params }: PageProps<"/transaksi/[invoiceNo]">) {
  const user = await requireCustomer();
  const invoiceNo = invoiceNoSchema.safeParse((await params).invoiceNo);
  if (!invoiceNo.success) notFound();

  // Scoped by userId: another customer's invoice is not found (checklist 6).
  const trx = await getCustomerTransaction(user.id, invoiceNo.data);
  if (!trx) notFound();

  const header = HEADERS[trx.status];
  const { product } = trx;
  const isPulsa = product.type === "PULSA";

  return (
    <div className="mx-auto w-full max-w-3xl px-margin-mobile py-space-lg md:px-margin print:max-w-none print:p-0">
      <PageHeading crumbs={[{ label: "Riwayat", href: "/riwayat" }, { label: trx.invoiceNo }]} />

      <section className="mb-space-xl flex flex-col items-center text-center print:hidden">
        <span className={`flex h-20 w-20 items-center justify-center rounded-full ring-8 ${header.ring}`}>
          <span className="material-symbols-outlined icon-filled text-[44px]" aria-hidden>
            {header.icon}
          </span>
        </span>
        <h1 className="mt-space-md text-display-lg-mobile font-extrabold tracking-tight text-on-surface md:text-display-lg">
          {header.title}
        </h1>
        <p className="mt-space-xs max-w-md text-body-lg text-on-surface-variant">{header.text}</p>
        {trx.status === "PENDING" && (
          <Link
            href={`/checkout/${trx.invoiceNo}`}
            className="mt-space-md inline-flex items-center gap-1 rounded-xl bg-primary-container px-space-lg py-space-sm text-label-lg text-on-primary shadow-md hover:bg-primary"
          >
            Lanjutkan Pembayaran
            <span className="material-symbols-outlined text-[18px]" aria-hidden>
              arrow_forward
            </span>
          </Link>
        )}
      </section>

      <article className="card-raised overflow-hidden print:shadow-none" aria-labelledby="invoice-title">
        <header className="flex items-center justify-between gap-space-sm bg-surface-container-low px-space-lg py-space-md">
          <div className="flex items-center gap-space-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-container text-on-primary">
              <span className="material-symbols-outlined text-[24px]" aria-hidden>
                receipt_long
              </span>
            </span>
            <div>
              <p className="text-label-sm uppercase tracking-wider text-on-surface-variant">Bukti Transaksi</p>
              <h2 id="invoice-title" className="text-headline-sm font-bold text-on-surface">
                PulsaKu
              </h2>
            </div>
          </div>
          <StatusBadge status={trx.status} />
        </header>

        <div className="p-space-lg">
          <div className="rounded-xl bg-surface-container-low p-space-md">
            <p className="text-label-md text-on-surface-variant">Total Pembayaran</p>
            <p className="tnum text-display-lg font-extrabold text-primary-container">{formatRupiah(trx.amount)}</p>
          </div>

          <dl className="mt-space-md divide-y divide-surface-container text-body-md">
            <Row label="No. Invoice">
              <span className="tnum font-mono font-semibold">{trx.invoiceNo}</span>
            </Row>
            <Row label="Waktu Transaksi">{formatDateTime(trx.createdAt)} WIB</Row>
            {trx.paidAt && <Row label="Waktu Pembayaran">{formatDateTime(trx.paidAt)} WIB</Row>}
            <Row label="Nomor Tujuan">
              <span className="tnum font-semibold">{formatPhone(trx.phoneNumber.number)}</span>
            </Row>
            <Row label="Produk">
              <span className="block font-semibold">{product.name}</span>
              <span className="block text-body-sm text-on-surface-variant">{productDetail(trx)}</span>
            </Row>
            <Row label="Metode Pembayaran">{trx.paymentMethod?.name ?? "-"}</Row>
            <Row label="Status">
              <StatusBadge status={trx.status} />
            </Row>
          </dl>

          <div className="mt-space-md rounded-lg bg-surface-container-low px-space-md py-space-sm text-body-sm">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Harga {isPulsa ? "Pulsa" : "Paket"}</span>
              <span className="tnum">{formatRupiah(trx.amount)}</span>
            </div>
            <div className="mt-1 flex justify-between font-bold">
              <span>Total Biaya</span>
              <span className="tnum text-primary-container">{formatRupiah(trx.amount)}</span>
            </div>
          </div>

          {trx.status === "PAID" && <EffectNote trx={trx} />}
        </div>
      </article>

      <div className="mt-space-lg grid grid-cols-1 gap-space-md sm:grid-cols-3 print:hidden">
        <PrintButton />
        <Link
          href="/riwayat"
          className="flex h-12 items-center justify-center gap-space-xs rounded-xl bg-surface-container-lowest text-label-lg text-primary-container shadow-sm transition-colors hover:bg-surface-container-low"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            history
          </span>
          Lihat Riwayat
        </Link>
        <Link
          href={`/dashboard?nomor=${trx.phoneNumber.id}`}
          className="flex h-12 items-center justify-center gap-space-xs rounded-xl bg-primary-container text-label-lg text-on-primary shadow-md transition-colors hover:bg-primary"
        >
          Kembali ke Beranda
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            arrow_forward
          </span>
        </Link>
      </div>
    </div>
  );
}

function productDetail(trx: CustomerTransaction) {
  const { product } = trx;
  if (product.type === "PULSA") return `Pulsa ${formatRupiah(product.nominal ?? 0)} • Masa aktif +${product.validityDays} hari`;
  return `Kuota ${formatQuota(product.quotaMb ?? 0)} • Berlaku ${product.validityDays} hari`;
}

/** What the PAID rule did, from the stored data (balance / package). */
function EffectNote({ trx }: { trx: CustomerTransaction }) {
  const text =
    trx.product.type === "PULSA"
      ? `Pulsa ${formatRupiah(trx.product.nominal ?? 0)} sudah masuk ke nomor ${formatPhone(trx.phoneNumber.number)}. Sisa pulsa saat ini ${formatRupiah(trx.phoneNumber.balance)}, masa aktif hingga ${formatDate(trx.phoneNumber.activeUntil)}.`
      : trx.activePackage
        ? `Kuota ${formatQuota(trx.activePackage.quotaTotalMb)} sudah aktif di nomor ${formatPhone(trx.phoneNumber.number)} sampai ${formatDateTime(trx.activePackage.expiredAt)} WIB.`
        : `Paket sudah aktif di nomor ${formatPhone(trx.phoneNumber.number)}.`;
  return (
    <div className="mt-space-md flex items-start gap-space-sm rounded-xl bg-surface-container-low p-space-md">
      <span className="material-symbols-outlined mt-px text-[20px] text-primary-container" aria-hidden>
        info
      </span>
      <div>
        <p className="text-label-lg text-on-surface">{trx.product.type === "PULSA" ? "Pulsa Berhasil Ditambahkan" : "Paket Langsung Aktif"}</p>
        <p className="mt-0.5 text-body-sm text-on-surface-variant">{text}</p>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-space-md py-space-sm">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className="text-right text-on-surface">{children}</dd>
    </div>
  );
}
