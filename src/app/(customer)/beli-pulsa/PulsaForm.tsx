"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { NumberChoices, type NumberOption } from "@/components/customer/NumberChoices";
import { Alert } from "@/components/ui/Alert";
import { createPurchaseAction, type PurchaseState } from "../checkout/actions";

type PulsaOption = { id: number; nominal: string; price: string; validityDays: number };

export function PulsaForm({
  numbers,
  products,
  initialNumberId,
}: {
  numbers: NumberOption[];
  products: PulsaOption[];
  initialNumberId: number;
}) {
  const [state, formAction, pending] = useActionState<PurchaseState, FormData>(createPurchaseAction, {});
  const [numberId, setNumberId] = useState<number | null>(initialNumberId);
  const [productId, setProductId] = useState<number | null>(null);

  const number = numbers.find((n) => n.id === numberId);
  const product = products.find((p) => p.id === productId);
  const ready = Boolean(number && product);
  const error = state.message ?? state.errors?.phoneNumberId ?? state.errors?.productId;

  return (
    <form action={formAction} className="grid grid-cols-1 items-start gap-space-lg lg:grid-cols-12">
      <div className="flex flex-col gap-space-lg lg:col-span-7">
        <section className="card-raised p-space-md md:p-space-lg" aria-labelledby="step-number">
          <StepTitle step={1} id="step-number" title="Pilih Nomor Ponsel" />
          <NumberChoices options={numbers} value={numberId} onChange={setNumberId} />
          <div className="mt-space-md flex flex-wrap items-center justify-between gap-space-xs rounded-lg bg-surface-container-low px-space-md py-2.5">
            <p className="text-body-sm text-on-surface-variant">{number?.detail ?? "Pilih nomor tujuan"}</p>
            <Link href="/profil" className="flex items-center gap-1 text-label-md font-semibold text-primary hover:underline">
              <span className="material-symbols-outlined text-[16px]" aria-hidden>
                add
              </span>
              Nomor Baru
            </Link>
          </div>
        </section>

        <section className="card-raised p-space-md md:p-space-lg" aria-labelledby="step-nominal">
          <StepTitle step={2} id="step-nominal" title="Pilih Nominal Pulsa" />
          <div role="radiogroup" aria-labelledby="step-nominal" className="grid grid-cols-1 gap-space-md sm:grid-cols-2 md:grid-cols-3">
            {products.map((p) => {
              const checked = p.id === productId;
              return (
                <label
                  key={p.id}
                  className={`relative flex cursor-pointer flex-col justify-between p-space-md transition-all duration-200 hover:-translate-y-1 has-focus-visible:ring-2 has-focus-visible:ring-primary-container ${
                    checked ? "option-tile option-tile-selected" : "option-tile hover:bg-surface-container-low"
                  }`}
                >
                  <input
                    type="radio"
                    name="productId"
                    value={p.id}
                    checked={checked}
                    onChange={() => setProductId(p.id)}
                    className="sr-only"
                  />
                  <span className="flex items-start justify-between">
                    <span>
                      <span className={`block text-label-sm ${checked ? "font-semibold text-primary" : "text-on-surface-variant"}`}>
                        Pulsa Reguler
                      </span>
                      <span className="tnum mt-0.5 block text-headline-md font-bold text-on-surface">{p.nominal}</span>
                    </span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        checked ? "bg-primary-container text-on-primary" : "bg-surface-container"
                      }`}
                      aria-hidden
                    >
                      {checked && <span className="material-symbols-outlined text-[16px]">check</span>}
                    </span>
                  </span>
                  <span className="mt-space-md flex flex-col gap-0.5">
                    <span className="flex items-center gap-1 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden>
                        calendar_today
                      </span>
                      <span className="text-body-sm">Masa aktif +{p.validityDays} hari</span>
                    </span>
                    <span className="tnum mt-1 text-label-lg font-bold text-primary">Harga {p.price}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="flex flex-col gap-space-md lg:sticky lg:top-24 lg:col-span-5">
        <div className="card-raised p-space-md md:p-space-lg">
          <div className="mb-space-md flex items-center justify-between pb-space-sm">
            <h2 className="text-headline-sm font-bold text-on-surface">Ringkasan Pembelian</h2>
            <span className="rounded-full bg-surface-container px-2 py-0.5 text-label-sm font-medium text-on-surface-variant">
              Langkah Terakhir
            </span>
          </div>

          <div className="mb-space-md flex items-center gap-space-md rounded-xl bg-surface-container-low p-space-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary-container shadow-sm">
              <span className="material-symbols-outlined text-[24px]" aria-hidden>
                sim_card
              </span>
            </span>
            <div className="min-w-0">
              <p className="tnum truncate text-label-lg font-bold text-on-surface">{number?.label ?? "Belum dipilih"}</p>
              <p className="truncate text-body-sm text-on-surface-variant">Nomor tujuan</p>
            </div>
          </div>

          <dl className="flex flex-col gap-space-sm py-space-sm text-body-md">
            <SummaryRow label="Produk" value={product ? `Pulsa ${product.nominal}` : "-"} />
            <SummaryRow
              label="Masa Aktif Tambahan"
              value={product ? `+${product.validityDays} Hari` : "-"}
              valueClass={product ? "text-tertiary-container" : undefined}
            />
            <SummaryRow label="Harga" value={product?.price ?? "-"} />
          </dl>

          <div className="my-space-sm h-px bg-surface-container" />

          <div className="mb-space-md flex items-end justify-between py-space-sm">
            <span className="block text-label-sm uppercase tracking-wider text-on-surface-variant">Total Pembayaran</span>
            <span className="tnum text-display-lg-mobile font-extrabold text-primary-container md:text-display-lg">
              {product?.price ?? "Rp 0"}
            </span>
          </div>

          {error && (
            <div className="mb-space-md">
              <Alert tone="error">{error}</Alert>
            </div>
          )}

          <button
            type="submit"
            disabled={!ready || pending}
            className="group flex h-12 w-full items-center justify-center gap-space-xs rounded-xl bg-primary-container text-label-lg font-bold text-on-primary shadow-md transition-all duration-200 hover:bg-primary hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
          >
            {pending ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
                Memproses...
              </>
            ) : (
              <>
                Lanjut ke Pembayaran
                <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1" aria-hidden>
                  arrow_forward
                </span>
              </>
            )}
          </button>
          {!ready && (
            <p className="mt-space-sm text-center text-body-sm text-on-surface-variant">
              Pilih nomor dan nominal pulsa untuk melanjutkan.
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}

function StepTitle({ step, id, title }: { step: number; id: string; title: string }) {
  return (
    <div className="mb-space-md flex items-center gap-space-xs pb-space-sm">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-container text-label-md font-bold text-on-primary">
        {step}
      </span>
      <h2 id={id} className="text-headline-sm font-semibold text-on-surface">
        {title}
      </h2>
    </div>
  );
}

function SummaryRow({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between gap-space-sm">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className={`tnum text-right font-semibold ${valueClass ?? "text-on-surface"}`}>{value}</dd>
    </div>
  );
}
