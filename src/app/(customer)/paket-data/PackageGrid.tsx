"use client";

import { useActionState, useState } from "react";
import { NumberChoices, type NumberOption } from "@/components/customer/NumberChoices";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { packageTheme } from "@/components/customer/package-theme";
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
        {packages.map((pkg) => (
          <PackageCardView key={pkg.id} pkg={pkg} disabled={numbers.length === 0} onBuy={() => setChosen(pkg)} />
        ))}
      </div>

      <Modal open={chosen !== null} onClose={() => setChosen(null)} title="Pilih Nomor Tujuan" icon="sim_card">
        {chosen && <BuyForm pkg={chosen} numbers={numbers} initialNumberId={selectedNumberId} />}
      </Modal>
    </>
  );
}

/**
 * One package card, themed by category (colours, icon, tagline). Animations
 * are CSS only and stop under prefers-reduced-motion (globals.css).
 */
function PackageCardView({ pkg, disabled, onBuy }: { pkg: PackageCard; disabled: boolean; onBuy: () => void }) {
  const theme = packageTheme(pkg.category, pkg.validityDays);
  const [amount, unit] = pkg.quota.split(" ");
  return (
    <article
      className={`${theme.className} card-raised group relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl`}
    >
      <div className="pkg-header pkg-on-header relative flex h-32 items-start justify-between overflow-hidden p-space-md">
        <span
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 animate-pkg-spin-slow rounded-full border-2 border-dashed border-current opacity-20"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] bg-white/30 blur-sm group-hover:animate-pkg-shine"
          aria-hidden
        />
        <span className="relative mt-1 flex h-14 w-14 items-center justify-center" aria-hidden>
          <span className="absolute inset-0 animate-pkg-wave rounded-2xl border-2 border-current" />
          <span className="absolute inset-0 animate-pkg-wave rounded-2xl border-2 border-current [animation-delay:1.4s]" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/25 shadow-lg ring-1 ring-white/50 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            <span className="material-symbols-outlined icon-filled animate-pkg-float text-[30px]">{theme.icon}</span>
          </span>
        </span>
        <div className="relative flex flex-col items-end gap-1.5 text-right">
          {pkg.bestSeller && (
            <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-label-sm font-bold uppercase tracking-wider text-secondary shadow-sm">
              <span className="material-symbols-outlined icon-filled text-[14px]" aria-hidden>
                star
              </span>
              Terlaris
            </span>
          )}
          <span className="pkg-ink rounded-full bg-white/90 px-2.5 py-0.5 text-label-sm font-bold">{pkg.category}</span>
          <span className="text-label-sm font-semibold opacity-90">{theme.tagline}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-space-lg pt-space-md">
        <p className="flex items-baseline gap-1">
          <span className="tnum text-display-lg font-extrabold text-on-surface">{amount}</span>
          <span className="pkg-accent text-headline-sm font-bold">{unit}</span>
        </p>
        <h2 className="mt-1 text-headline-sm font-bold text-on-surface">{pkg.name}</h2>
        <p className="pkg-soft pkg-ink mb-space-lg mt-space-md flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-label-md font-semibold">
          <span className="material-symbols-outlined text-[16px]" aria-hidden>
            schedule
          </span>
          Masa aktif {pkg.validityDays} hari
        </p>
        <div className="mt-auto flex items-end justify-between gap-space-sm border-t border-surface-container pt-space-md">
          <div>
            <p className="text-label-sm text-on-surface-variant">Harga</p>
            <p className="tnum text-headline-md font-extrabold text-on-surface">{pkg.price}</p>
          </div>
          <button
            type="button"
            onClick={onBuy}
            disabled={disabled}
            aria-label={`Beli ${pkg.name}`}
            className="pkg-button group/buy flex items-center gap-1 rounded-xl px-space-md py-space-sm text-label-lg font-bold shadow-md transition-all hover:shadow-lg hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Beli
            <span className="material-symbols-outlined text-[18px] transition-transform group-hover/buy:translate-x-1" aria-hidden>
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </article>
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
