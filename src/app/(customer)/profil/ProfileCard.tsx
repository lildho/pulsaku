"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordField, TextField } from "@/components/ui/TextField";
import { changePasswordAction, updateNameAction, type ActionState } from "./actions";

type Props = { name: string; email: string; initials: string; joined: string };

export function ProfileCard({ name, email, initials, joined }: Props) {
  const [state, formAction, pending] = useActionState(updateNameAction, {} as ActionState);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <section className="card-raised overflow-hidden lg:col-span-5" aria-labelledby="data-profil-title">
      <div className="h-1.5 bg-gradient-to-r from-primary-container to-secondary-container" aria-hidden />
      <div className="space-y-space-lg p-space-lg">
        <div className="flex items-center gap-space-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
            <span className="material-symbols-outlined text-[22px]" aria-hidden>
              badge
            </span>
          </span>
          <div>
            <h2 id="data-profil-title" className="text-headline-sm text-on-surface">
              Data Profil
            </h2>
            <p className="text-body-sm text-on-surface-variant">Informasi identitas akun</p>
          </div>
        </div>

        <div className="flex items-center gap-space-md rounded-xl bg-surface-container-low p-space-md">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-container to-[#0037b0] text-headline-md font-bold text-on-primary">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-headline-sm text-on-surface">{name}</p>
            <p className="truncate text-body-md text-on-surface-variant">{email}</p>
            <p className="mt-1 text-body-sm text-outline">Bergabung sejak {joined}</p>
          </div>
        </div>

        {notice && <Alert tone="success">{notice}</Alert>}
        {state.ok && state.message && !notice && <Alert tone="success">{state.message}</Alert>}

        <form action={formAction} className="space-y-4" noValidate>
          <TextField
            label="Nama Lengkap"
            name="name"
            icon="person"
            autoComplete="name"
            defaultValue={state.values?.name ?? name}
            error={state.errors?.name}
            required
          />
          <div className="space-y-1.5">
            <label htmlFor="email-readonly" className="block text-label-lg text-on-surface">
              Alamat Email
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[20px] text-outline" aria-hidden>
                mail
              </span>
              <input
                id="email-readonly"
                type="email"
                value={email}
                readOnly
                aria-describedby="email-note"
                className="h-12 w-full cursor-not-allowed rounded-lg border border-transparent bg-surface-container pl-11 pr-4 text-body-md text-on-surface-variant outline-none"
              />
            </div>
            <p id="email-note" className="text-body-sm text-outline">
              Email tidak dapat diubah.
            </p>
          </div>
          <div className="flex flex-col gap-space-sm pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                setPasswordOpen(true);
              }}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-surface-container-lowest text-label-lg text-[#1E293B] transition-colors hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden>
                lock_reset
              </span>
              Ubah Password
            </button>
            <div className="flex-1">
              <SubmitButton pending={pending} pendingLabel="Menyimpan...">
                Simpan Perubahan
              </SubmitButton>
            </div>
          </div>
        </form>
      </div>

      <Modal open={passwordOpen} onClose={() => setPasswordOpen(false)} title="Ubah Password" icon="lock_reset">
        <ChangePasswordForm
          onDone={(message) => {
            setPasswordOpen(false);
            setNotice(message);
          }}
        />
      </Modal>
    </section>
  );
}

function ChangePasswordForm({ onDone }: { onDone: (message: string) => void }) {
  const [state, formAction, pending] = useActionState(async (prev: ActionState, formData: FormData) => {
    const result = await changePasswordAction(prev, formData);
    if (result.ok) onDone(result.message ?? "Password berhasil diubah");
    return result;
  }, {} as ActionState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <PasswordField
        label="Password Lama"
        name="currentPassword"
        autoComplete="current-password"
        error={state.errors?.currentPassword}
        required
      />
      <PasswordField
        label="Password Baru"
        name="newPassword"
        placeholder="Min. 8 karakter"
        autoComplete="new-password"
        error={state.errors?.newPassword}
        required
      />
      <PasswordField
        label="Konfirmasi Password Baru"
        name="confirmPassword"
        icon="lock_reset"
        autoComplete="new-password"
        error={state.errors?.confirmPassword}
        required
      />
      <SubmitButton pending={pending} pendingLabel="Menyimpan...">
        Simpan Password
      </SubmitButton>
    </form>
  );
}
