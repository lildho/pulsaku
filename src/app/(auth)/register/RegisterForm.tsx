"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register, type FormState } from "../actions";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordField, TextField } from "@/components/ui/TextField";

const initialState: FormState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, initialState);
  const errors = state.errors ?? {};

  return (
    <>
      <form action={formAction} className="space-y-4" noValidate>
        <TextField
          label="Nama Lengkap"
          name="name"
          icon="person"
          placeholder="cth. Budi Pratama"
          autoComplete="name"
          defaultValue={state.values?.name}
          error={errors.name}
          required
        />
        <TextField
          label="Alamat Email"
          name="email"
          type="email"
          icon="mail"
          placeholder="nama@email.com"
          autoComplete="email"
          defaultValue={state.values?.email}
          error={errors.email}
          required
        />
        <TextField
          label="Nomor HP"
          name="phone"
          type="tel"
          icon="phone_iphone"
          placeholder="08xxxxxxxxxx"
          autoComplete="tel"
          inputMode="tel"
          defaultValue={state.values?.phone}
          error={errors.phone}
          required
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PasswordField
            label="Kata Sandi"
            name="password"
            placeholder="Min. 8 karakter"
            autoComplete="new-password"
            error={errors.password}
            required
          />
          <PasswordField
            label="Konfirmasi Sandi"
            name="confirmPassword"
            icon="lock_reset"
            placeholder="Ulangi sandi"
            autoComplete="new-password"
            error={errors.confirmPassword}
            required
          />
        </div>
        <div className="pt-2">
          <SubmitButton pending={pending} pendingLabel="Mendaftarkan...">
            Daftar Sekarang
          </SubmitButton>
        </div>
      </form>
      <p className="mt-6 text-center text-body-sm text-on-surface-variant">
        Sudah punya akun?
        <Link href="/login" className="ml-1 text-label-md font-semibold text-primary-container hover:underline">
          Masuk
        </Link>
      </p>
    </>
  );
}
