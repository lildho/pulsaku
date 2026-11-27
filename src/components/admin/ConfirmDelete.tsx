"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import type { AdminFormState } from "@/app/admin/produk/actions";

/** Trash button that asks for confirmation in a dialog and shows the server's refusal. */
export function ConfirmDelete({
  id,
  itemName,
  title,
  action,
}: {
  id: number;
  itemName: string;
  title: string;
  action: (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Hapus ${itemName}`}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden>
          delete
        </span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={title} icon="delete">
        <ConfirmForm id={id} itemName={itemName} action={action} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function ConfirmForm({
  id,
  itemName,
  action,
  onDone,
}: {
  id: number;
  itemName: string;
  action: (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, {});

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

  return (
    <form action={formAction} className="flex flex-col gap-space-md">
      <input type="hidden" name="id" value={id} />
      <p className="text-body-md text-on-surface">
        Hapus <strong>{itemName}</strong>? Tindakan ini tidak dapat dibatalkan.
      </p>
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <div className="flex justify-end gap-space-sm">
        <button type="button" onClick={onDone} className="h-11 rounded-lg px-space-md text-label-lg text-on-surface hover:bg-surface-container-low">
          Batal
        </button>
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-lg bg-error px-space-md text-label-lg text-on-error transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Menghapus..." : "Hapus"}
        </button>
      </div>
    </form>
  );
}
