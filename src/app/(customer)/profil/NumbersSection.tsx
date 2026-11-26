"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { addNumberAction, deleteNumberAction, type ActionState } from "./actions";

export type NumberView = {
  id: number;
  label: string;
  balance: string;
  activeUntil: string;
  active: boolean;
};

type Feedback = { tone: "success" | "error"; text: string } | null;

export function NumbersSection({ numbers }: { numbers: NumberView[] }) {
  const [addOpen, setAddOpen] = useState(false);
  const [toDelete, setToDelete] = useState<NumberView | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  return (
    <section className="card-raised space-y-space-lg p-space-lg lg:col-span-7" aria-labelledby="nomor-saya-title">
      <div className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-space-sm">
            <h2 id="nomor-saya-title" className="text-headline-sm text-on-surface">
              Nomor Saya
            </h2>
            <span className="rounded-full bg-surface-container px-2 py-0.5 text-label-sm font-semibold text-primary">
              {numbers.length} Nomor Tersimpan
            </span>
          </div>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Nomor milikmu untuk isi pulsa dan beli paket data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setAddOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 self-start whitespace-nowrap rounded-xl bg-primary-container px-space-md py-3 text-label-lg font-bold text-on-primary shadow-[0_5px_0_0_#002882,0_12px_20px_-4px_rgba(29,78,216,0.35)] transition-all hover:brightness-110 active:translate-y-1 active:shadow-none"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            add_call
          </span>
          Tambah Nomor
        </button>
      </div>

      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}

      <ul className="space-y-space-md">
        {numbers.map((n) => (
          <li
            key={n.id}
            className="flex flex-col gap-space-md rounded-xl border border-surface-container-high bg-surface-container-lowest p-space-md sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-space-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
                <span className="material-symbols-outlined text-[24px]" aria-hidden>
                  sim_card
                </span>
              </span>
              <div>
                <p className="tnum text-headline-sm text-on-surface">{n.label}</p>
                <p className="flex items-center gap-1.5 text-body-sm text-on-surface-variant">
                  <span className={`h-2 w-2 rounded-full ${n.active ? "bg-tertiary-container" : "bg-error"}`} aria-hidden />
                  {n.active ? `Aktif s/d ${n.activeUntil}` : `Tidak aktif sejak ${n.activeUntil}`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-space-sm sm:justify-end">
              <div className="mr-space-sm text-left sm:text-right">
                <p className="text-label-sm text-on-surface-variant">Sisa Pulsa</p>
                <p className="tnum text-label-lg font-bold text-on-surface">{n.balance}</p>
              </div>
              <Link
                href={`/beli-pulsa?nomor=${n.id}`}
                className="inline-flex items-center gap-1 rounded-lg bg-primary-container px-space-sm py-space-xs text-label-md text-on-primary transition-colors hover:bg-on-primary-fixed-variant"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden>
                  bolt
                </span>
                Isi Pulsa
              </Link>
              <Link
                href={`/paket-data?nomor=${n.id}`}
                className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-space-sm py-space-xs text-label-md text-primary-container transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden>
                  wifi
                </span>
                Beli Paket
              </Link>
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setToDelete(n);
                }}
                aria-label={`Hapus nomor ${n.label}`}
                title="Hapus nomor"
                className="rounded-lg bg-surface-container-low p-2 text-outline transition-colors hover:bg-error-container hover:text-error"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden>
                  delete
                </span>
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Tambah Nomor" icon="add_call">
        <AddNumberForm
          onDone={(text) => {
            setAddOpen(false);
            setFeedback({ tone: "success", text });
          }}
        />
      </Modal>

      <Modal open={toDelete !== null} onClose={() => setToDelete(null)} title="Hapus Nomor" icon="delete">
        {toDelete && (
          <DeleteNumberForm
            number={toDelete}
            onCancel={() => setToDelete(null)}
            onDone={(result) => {
              setToDelete(null);
              setFeedback(result);
            }}
          />
        )}
      </Modal>
    </section>
  );
}

function AddNumberForm({ onDone }: { onDone: (message: string) => void }) {
  const [state, formAction, pending] = useActionState(async (prev: ActionState, formData: FormData) => {
    const result = await addNumberAction(prev, formData);
    if (result.ok) onDone(result.message ?? "Nomor berhasil ditambahkan");
    return result;
  }, {} as ActionState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <TextField
        label="Nomor HP"
        name="phone"
        type="tel"
        inputMode="tel"
        icon="phone_iphone"
        placeholder="08xxxxxxxxxx"
        autoComplete="tel"
        defaultValue={state.values?.phone}
        error={state.errors?.phone}
        required
      />
      <p className="text-body-sm text-on-surface-variant">
        Nomor baru mulai dengan saldo Rp 0 dan masa aktif 30 hari.
      </p>
      <SubmitButton pending={pending} pendingLabel="Menyimpan...">
        Simpan Nomor
      </SubmitButton>
    </form>
  );
}

function DeleteNumberForm({
  number,
  onCancel,
  onDone,
}: {
  number: NumberView;
  onCancel: () => void;
  onDone: (result: { tone: "success" | "error"; text: string }) => void;
}) {
  const [, formAction, pending] = useActionState(async (prev: ActionState, formData: FormData) => {
    const result = await deleteNumberAction(prev, formData);
    onDone({ tone: result.ok ? "success" : "error", text: result.message ?? "Terjadi kesalahan" });
    return result;
  }, {} as ActionState);

  return (
    <form action={formAction} className="space-y-space-lg">
      <input type="hidden" name="id" value={number.id} />
      <p className="text-body-md text-on-surface">
        Hapus nomor <strong className="tnum">{number.label}</strong> dari daftar nomor Anda?
      </p>
      <div className="flex gap-space-sm">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 flex-1 rounded-lg border border-[#CBD5E1] bg-surface-container-lowest text-label-lg text-[#1E293B] transition-colors hover:bg-surface-container-low"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={pending}
          className="h-12 flex-1 rounded-lg bg-error text-label-lg text-on-error transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Menghapus..." : "Hapus"}
        </button>
      </div>
    </form>
  );
}
