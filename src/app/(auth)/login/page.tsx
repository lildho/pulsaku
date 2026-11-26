import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk | PulsaKu" };

const notices = {
  terdaftar: { tone: "success", text: "Pendaftaran berhasil. Silakan masuk dengan akun baru Anda." },
  nonaktif: { tone: "error", text: "Akun Anda dinonaktifkan. Hubungi admin untuk mengaktifkan kembali." },
} as const;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { pesan } = await searchParams;
  const notice = typeof pesan === "string" && pesan in notices ? notices[pesan as keyof typeof notices] : undefined;

  return (
    <AuthShell>
      <div className="mb-8">
        <h1 className="mb-2 text-headline-lg font-bold text-on-surface">Masuk ke Akun</h1>
        <p className="text-body-md text-on-surface-variant">
          Selamat datang kembali! Isi detail akun Anda untuk melanjutkan transaksi pulsa dan kuota.
        </p>
      </div>
      <LoginForm notice={notice} />
    </AuthShell>
  );
}
