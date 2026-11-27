import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeading } from "@/components/customer/PageHeading";
import { requireCustomer } from "@/lib/auth";
import { formatQuota } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { getActivePaymentMethods, getCustomerTransaction } from "@/lib/queries/catalog";
import { invoiceNoSchema } from "@/lib/validation/transaction";
import { cancelAction, failAction } from "../actions";
import { PaymentForm } from "./PaymentForm";

export const metadata: Metadata = { title: "Checkout | PulsaKu" };

export default async function CheckoutPage({ params }: PageProps<"/checkout/[invoiceNo]">) {
  const user = await requireCustomer();
  const invoiceNo = invoiceNoSchema.safeParse((await params).invoiceNo);
  if (!invoiceNo.success) notFound();

  // Someone else's invoice looks the same as a missing one.
  const trx = await getCustomerTransaction(user.id, invoiceNo.data);
  if (!trx) notFound();
  if (trx.status !== "PENDING") redirect(`/transaksi/${trx.invoiceNo}`);

  const methods = await getActivePaymentMethods();
  const { product } = trx;
  const isPulsa = product.type === "PULSA";
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  return (
    <div className="mx-auto w-full max-w-7xl px-margin-mobile py-space-lg md:px-margin">
      <PageHeading
        crumbs={[{ label: "Checkout Pembayaran" }]}
        title="Konfirmasi & Pembayaran"
        description="Periksa pesanan, pilih metode pembayaran, lalu selesaikan pembayaran."
        aside={
          <span className="flex w-fit items-center gap-1.5 rounded-full bg-secondary-fixed px-space-sm py-1 text-label-md font-semibold text-on-secondary-fixed-variant">
            <span className="material-symbols-outlined text-[16px]" aria-hidden>
              schedule
            </span>
            Menunggu Pembayaran
          </span>
        }
      />

      <div className="grid grid-cols-1 items-start gap-space-lg lg:grid-cols-12">
        <section className="card-raised overflow-hidden lg:col-span-5" aria-labelledby="ringkasan-title">
          <div className="h-1.5 bg-gradient-to-r from-primary to-secondary-container" aria-hidden />
          <div className="p-space-lg">
            <div className="flex items-center justify-between gap-space-sm border-b border-surface-container pb-space-md">
              <h2 id="ringkasan-title" className="flex items-center gap-space-xs text-headline-sm md:text-headline-md font-bold text-on-surface">
                <span className="material-symbols-outlined text-[24px] text-primary-container" aria-hidden>
                  receipt_long
                </span>
                Ringkasan Pesanan
              </h2>
              <span className="tnum shrink-0 whitespace-nowrap rounded-lg bg-surface-container px-2 py-1 text-label-sm font-semibold text-on-surface-variant">
                {trx.invoiceNo}
              </span>
            </div>

            <div className="mt-space-md flex items-center gap-space-md rounded-xl bg-surface-container-low p-space-md">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest text-primary-container shadow-sm">
                <span className="material-symbols-outlined text-[26px]" aria-hidden>
                  {isPulsa ? "bolt" : "wifi"}
                </span>
              </span>
              <div className="min-w-0">
                <p className="text-label-sm font-semibold uppercase tracking-wider text-primary">
                  {isPulsa ? "Pulsa" : `Paket Data ${product.category.name}`}
                </p>
                <p className="text-body-lg font-bold text-on-surface">{product.name}</p>
              </div>
            </div>

            <div className="mt-space-md grid grid-cols-2 gap-space-sm">
              <Chip icon={isPulsa ? "account_balance_wallet" : "data_usage"}>
                {isPulsa ? `Pulsa ${formatRupiah(product.nominal ?? 0)}` : `Kuota ${formatQuota(product.quotaMb ?? 0)}`}
              </Chip>
              <Chip icon="event_available">
                {isPulsa ? `Masa aktif +${product.validityDays} hari` : `Berlaku ${product.validityDays} hari`}
              </Chip>
            </div>

            <dl className="mt-space-lg flex flex-col gap-space-sm border-t border-surface-container pt-space-md text-body-md">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden>
                    smartphone
                  </span>
                  Nomor Handphone
                </dt>
                <dd className="tnum font-semibold text-on-surface">{formatPhone(trx.phoneNumber.number)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-on-surface-variant">Harga</dt>
                <dd className="tnum text-on-surface">{formatRupiah(trx.amount)}</dd>
              </div>
            </dl>

            <div className="mt-space-md flex items-center justify-between rounded-xl border-l-4 border-primary-container bg-surface-container-low p-space-md">
              <span className="text-label-lg text-on-surface">Total Pembayaran</span>
              <span className="tnum whitespace-nowrap text-display-lg-mobile font-extrabold text-primary-container">{formatRupiah(trx.amount)}</span>
            </div>
          </div>
        </section>

        <section className="card-raised p-space-lg lg:col-span-7" aria-labelledby="metode-title">
          <div className="mb-space-md border-b border-surface-container pb-space-md">
            <h2 id="metode-title" className="text-headline-md font-bold text-on-surface">
              Pilih Metode Pembayaran
            </h2>
            <p className="text-body-sm text-on-surface-variant">Pilih salah satu metode pembayaran yang tersedia</p>
          </div>

          <PaymentForm invoiceNo={trx.invoiceNo} total={formatRupiah(trx.amount)} methods={methods} />

          <form action={cancelAction} className="mt-space-sm">
            <input type="hidden" name="invoiceNo" value={trx.invoiceNo} />
            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-space-xs rounded-xl border border-outline-variant bg-surface-container-lowest text-label-lg text-on-surface transition-colors hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden>
                close
              </span>
              Batalkan Pesanan
            </button>
          </form>

          <div className="mt-space-lg flex flex-col items-center gap-space-sm">
            <p className="flex items-center gap-1.5 rounded-lg bg-surface-container-low px-space-md py-space-sm text-body-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-primary-container" aria-hidden>
                info
              </span>
              <span>
                <strong className="font-semibold text-on-surface">Pembayaran bersifat simulasi</strong>, tidak ada uang sungguhan yang ditarik.
              </span>
            </p>
            {demoMode && (
              <form action={failAction}>
                <input type="hidden" name="invoiceNo" value={trx.invoiceNo} />
                <button type="submit" className="text-label-sm text-error underline-offset-2 hover:underline">
                  Simulasi pembayaran gagal
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Chip({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl bg-surface-container px-space-sm py-space-sm text-center">
      <span className="material-symbols-outlined text-[20px] text-primary-container" aria-hidden>
        {icon}
      </span>
      <span className="text-label-md text-on-surface">{children}</span>
    </div>
  );
}
