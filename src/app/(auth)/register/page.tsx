import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Daftar | PulsaKu" };

export default function RegisterPage() {
  return (
    <AuthShell>
      <div className="mb-8">
        <h1 className="mb-2 text-headline-lg font-bold text-on-surface">Daftar Akun</h1>
        <p className="text-body-md text-on-surface-variant">
          Buat akun untuk membeli pulsa dan paket data untuk nomor milikmu.
        </p>
      </div>
      <RegisterForm />
    </AuthShell>
  );
}
