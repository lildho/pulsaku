"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import type { AdminPaymentMethod } from "@/lib/queries/admin-catalog";
import type { AdminFormState } from "../produk/actions";
import { savePaymentMethodAction } from "./actions";

/** Add (no method) or rename (method) a payment method in a dialog. */
export function PaymentMethodDialog({ method }: { method?: AdminPaymentMethod }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {method ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Ubah ${method.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            edit
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-space-xs rounded-xl bg-primary-container px-space-lg py-space-sm text-label-lg text-on-primary shadow-card-hover transition-colors hover:bg-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            add_circle
          </span>
          Tambah Metode
        </button>
      )}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={method ? "Ubah Metode Pembayaran" : "Tambah Metode Pembayaran"}
        icon="account_balance_wallet"
      >
        <MethodForm method={method} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function MethodForm({ method, onDone }: { method?: AdminPaymentMethod; onDone: () => void }) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(savePaymentMethodAction, {});

  if (state.ok) {
    return (
      <div className="flex flex-col gap-space-md">
        <Alert tone="success">{state.message}</Alert>
        <button type="button" onClick={onDone} className="h-11 rounded-lg bg-surface-container text-label-lg text-on-surface">
          Tutup
        </button>
      </div>
    );
  }

  const inputId = method ? `metode-${method.id}` : "metode-baru";
  return (
    <form action={formAction} noValidate className="flex flex-col gap-space-md">
      {method && <input type="hidden" name="id" value={method.id} />}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-label-lg text-on-surface">
          Nama Metode <span className="text-error">*</span>
        </label>
        <input
          id={inputId}
          name="name"
          defaultValue={state.values?.name ?? method?.name ?? ""}
          maxLength={50}
          placeholder="Contoh: Transfer Bank"
          aria-invalid={state.errors?.name ? true : undefined}
          className={`h-12 w-full rounded-lg border bg-surface-container-low px-space-md text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:border-primary ${
            state.errors?.name ? "border-error" : "border-transparent"
          }`}
        />
        {state.errors?.name && <p className="text-body-sm text-error">{state.errors.name}</p>}
      </div>
      {!method && (
        <label className="flex items-center gap-space-sm text-body-md text-on-surface">
          <input type="checkbox" name="isActive" defaultChecked className="h-5 w-5 accent-primary-container" />
          Langsung aktif di checkout
        </label>
      )}
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <div className="flex justify-end gap-space-sm">
        <button type="button" onClick={onDone} className="h-11 rounded-lg px-space-md text-label-lg text-on-surface hover:bg-surface-container-low">
          Batal
        </button>
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-lg bg-primary-container px-space-md text-label-lg text-on-primary hover:bg-primary disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  );
}
