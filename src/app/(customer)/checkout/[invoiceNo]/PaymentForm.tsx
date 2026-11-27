"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { payAction, type PurchaseState } from "../actions";

type Method = { id: number; name: string };

const methodIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("qris")) return "qr_code_2";
  if (n.includes("wallet")) return "account_balance_wallet";
  return "account_balance";
};

export function PaymentForm({ invoiceNo, total, methods }: { invoiceNo: string; total: string; methods: Method[] }) {
  const [state, formAction, pending] = useActionState<PurchaseState, FormData>(payAction, {});
  const [methodId, setMethodId] = useState<number | null>(null);
  const error = state.message ?? state.errors?.paymentMethodId ?? state.errors?.invoiceNo;

  if (methods.length === 0) {
    return (
      <EmptyState
        icon="credit_card_off"
        title="Metode pembayaran belum tersedia"
        description="Belum ada metode pembayaran aktif. Silakan coba lagi nanti."
      />
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-space-md">
      <input type="hidden" name="invoiceNo" value={invoiceNo} />
      <fieldset className="flex flex-col gap-space-sm">
        <legend className="sr-only">Metode pembayaran</legend>
        {methods.map((method) => {
          const checked = method.id === methodId;
          return (
            <label
              key={method.id}
              className={`flex cursor-pointer items-center gap-space-md rounded-xl p-space-md transition-all has-focus-visible:ring-2 has-focus-visible:ring-primary-container ${
                checked ? "option-tile option-tile-selected" : "option-tile hover:bg-surface-container-low"
              }`}
            >
              <input
                type="radio"
                name="paymentMethodId"
                value={method.id}
                checked={checked}
                onChange={() => setMethodId(method.id)}
                className="h-5 w-5 accent-primary-container"
              />
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                <span className="material-symbols-outlined text-[22px]" aria-hidden>
                  {methodIcon(method.name)}
                </span>
              </span>
              <span className="flex-1 text-body-lg font-semibold text-on-surface">{method.name}</span>
              {checked && (
                <span className="material-symbols-outlined text-[22px] text-primary-container" aria-hidden>
                  check_circle
                </span>
              )}
            </label>
          );
        })}
      </fieldset>

      {error && <Alert tone="error">{error}</Alert>}

      {/* Disabled while pending so a double click sends one request; the
          server is idempotent anyway (FR-PAY-06). */}
      <button
        type="submit"
        disabled={methodId === null || pending}
        className="mt-space-sm flex h-14 w-full items-center justify-center gap-space-sm rounded-xl bg-primary text-headline-sm font-bold text-on-primary shadow-lg transition-all hover:bg-on-primary-fixed-variant active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
      >
        {pending ? (
          <>
            <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
            Memproses Pembayaran...
          </>
        ) : (
          <>
            <span className="material-symbols-outlined text-[22px]" aria-hidden>
              lock
            </span>
            <span className="tnum">Bayar Sekarang • {total}</span>
          </>
        )}
      </button>
      {methodId === null && <p className="text-center text-body-sm text-on-surface-variant">Pilih metode pembayaran terlebih dahulu.</p>}
    </form>
  );
}
