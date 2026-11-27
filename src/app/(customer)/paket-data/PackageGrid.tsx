"use client";

import { useActionState, useState } from "react";
import { NumberChoices, type NumberOption } from "@/components/customer/NumberChoices";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { createPurchaseAction, type PurchaseState } from "../checkout/actions";

type PackageCard = {
  id: number;
  name: string;
  quota: string;
  category: string;
  validityDays: number;
  price: string;
  bestSeller: boolean;
};

export function PackageGrid({
  packages,
  numbers,
  selectedNumberId,
}: {
  packages: PackageCard[];
  numbers: NumberOption[];
  selectedNumberId: number | null;
}) {
  const [chosen, setChosen] = useState<PackageCard | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => {
          const [amount, unit] = pkg.quota.split(" ");
          return (
            <article key={pkg.id} className="card-raised relative flex flex-col p-space-lg pt-space-xl transition-all duration-300 hover:-translate-y-1">
              {pkg.bestSeller && (
                <span className="absolute -top-3 left-space-md flex items-center gap-1 rounded-full bg-secondary-container px-2.5 py-0.5 text-label-sm font-bold uppercase tracking-wider text-on-secondary-container shadow-sm">
                  <span className="material-symbols-outlined icon-filled text-[14px]" aria-hidden>
                    star
                  </span>
                  Terlaris
                </span>
              )}
              <div className="flex items-start justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden>
                  <span className="material-symbols-outlined text-[20px]">wifi</span>
                </span>
                <span className="rounded bg-surface-container px-2 py-0.5 text-label-sm font-medium text-primary">{pkg.category}</span>
              </div>
              <p className="mt-space-md flex items-baseline gap-1">
                <span className="tnum text-display-lg font-extrabold text-on-surface">{amount}</span>
                <span className="text-headline-sm font-bold text-primary-container">{unit}</span>
              </p>
              <h2 className="mt-1 text-headline-sm font-bold text-on-surface">{pkg.name}</h2>
              <p className="mt-space-md flex items-center gap-1.5 text-body-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px]" aria-hidden>
                  calendar_today
                </span>
                Masa aktif {pkg.validityDays} hari
              </p>
              <div className="mt-auto flex items-end justify-between border-t border-surface-container pt-space-md">
                <p className="tnum text-headline-md font-extrabold text-primary-container">{pkg.price}</p>
                <button
                  type="button"
                  onClick={() => setChosen(pkg)}
                  disabled={numbers.length === 0}
                  aria-label={`Beli ${pkg.name}`}
                  className="flex items-center gap-1 rounded-xl bg-primary-container px-space-md py-space-sm text-label-lg font-bold text-on-primary shadow-md transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Beli
                  <span className="material-symbols-outlined text-[18px]" aria-hidden>
                    arrow_forward
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <Modal open={chosen !== null} onClose={() => setChosen(null)} title="Pilih Nomor Tujuan" icon="sim_card">
        {chosen && <BuyForm pkg={chosen} numbers={numbers} initialNumberId={selectedNumberId} />}
      </Modal>
    </>
  );
}

/** FR-BUY-03: "Beli" opens number selection, then continues to checkout. */
function BuyForm({ pkg, numbers, initialNumberId }: { pkg: PackageCard; numbers: NumberOption[]; initialNumberId: number | null }) {
  const [state, formAction, pending] = useActionState<PurchaseState, FormData>(createPurchaseAction, {});
  const [numberId, setNumberId] = useState<number | null>(initialNumberId ?? numbers[0]?.id ?? null);
  const error = state.message ?? state.errors?.phoneNumberId ?? state.errors?.productId;

  return (
    <form action={formAction} className="flex flex-col gap-space-md">
      <input type="hidden" name="productId" value={pkg.id} />
      <div className="rounded-xl bg-surface-container-low p-space-md">
        <p className="text-label-lg font-bold text-on-surface">{pkg.name}</p>
        <p className="mt-0.5 text-body-sm text-on-surface-variant">
          {pkg.quota} • {pkg.validityDays} hari • <span className="tnum font-semibold text-primary-container">{pkg.price}</span>
        </p>
      </div>
      <div>
        <p className="mb-space-xs text-label-md text-on-surface-variant">Kirim paket ke nomor</p>
        <NumberChoices options={numbers} value={numberId} onChange={setNumberId} />
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <SubmitButton pending={pending}>Lanjut ke Pembayaran</SubmitButton>
    </form>
  );
}
