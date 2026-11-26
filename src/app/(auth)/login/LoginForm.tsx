"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type FormState } from "../actions";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordField, TextField } from "@/components/ui/TextField";

const initialState: FormState = {};

export function LoginForm({ notice }: { notice?: { tone: "success" | "error"; text: string } }) {
  const [state, formAction, pending] = useActionState(login, initialState);
  const message = state.message
    ? { tone: "error" as const, text: state.message }
    : notice && !state.errors
      ? notice
      : null;

  return (
    <>
      <form action={formAction} className="space-y-4" noValidate>
        {message && <Alert tone={message.tone}>{message.text}</Alert>}
        <TextField
          label="Alamat Email"
          name="email"
          type="email"
          icon="mail"
          placeholder="nama@email.com"
          autoComplete="email"
          defaultValue={state.values?.email}
          error={state.errors?.email}
          required
        />
        <PasswordField
          label="Kata Sandi"
          name="password"
          placeholder="Masukkan kata sandi Anda"
          autoComplete="current-password"
          error={state.errors?.password}
          required
        />
        <div className="pt-2">
          <SubmitButton pending={pending} pendingLabel="Memeriksa...">
            Masuk Sekarang
          </SubmitButton>
        </div>
      </form>
      <p className="mt-6 text-center text-body-sm text-on-surface-variant">
        Belum punya akun PulsaKu?
        <Link href="/register" className="ml-1 text-label-md font-semibold text-primary-container hover:underline">
          Daftar Gratis
        </Link>
      </p>
    </>
  );
}
