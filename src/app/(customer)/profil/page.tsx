import type { Metadata } from "next";
import Link from "next/link";
import { requireCustomer } from "@/lib/auth";
import { formatDate, formatMonthYear, initials } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { getProfileNumbers, getProfileUser } from "@/lib/queries/customer";
import { NumbersSection } from "./NumbersSection";
import { ProfileCard } from "./ProfileCard";

export const metadata: Metadata = { title: "Profil | PulsaKu" };

export default async function ProfilePage() {
  const session = await requireCustomer();
  const [user, numbers] = await Promise.all([getProfileUser(session.id), getProfileNumbers(session.id)]);
  const now = new Date();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-space-lg px-margin-mobile py-space-lg md:px-margin">
      <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs text-body-sm text-on-surface-variant">
        <Link href="/dashboard" className="flex items-center gap-1 hover:text-primary-container">
          <span className="material-symbols-outlined text-[16px]" aria-hidden>
            home
          </span>
          Beranda
        </Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-on-surface" aria-current="page">
          Profil Akun
        </span>
      </nav>

      <div>
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2.5 py-1 text-label-sm font-semibold text-primary">
          <span className="material-symbols-outlined text-[14px]" aria-hidden>
            manage_accounts
          </span>
          Pengaturan Akun
        </span>
        <h1 className="mt-space-sm text-headline-lg font-bold tracking-tight text-on-surface md:text-display-lg">
          Profil Pengguna
        </h1>
        <p className="text-body-md text-on-surface-variant">Kelola data akun dan nomor telepon milik Anda.</p>
      </div>

      <div className="grid grid-cols-1 items-start gap-space-lg lg:grid-cols-12">
        <ProfileCard
          name={user.name}
          email={user.email}
          initials={initials(user.name)}
          joined={formatMonthYear(user.createdAt)}
        />
        <NumbersSection
          numbers={numbers.map((n) => ({
            id: n.id,
            label: formatPhone(n.number),
            balance: formatRupiah(n.balance),
            activeUntil: formatDate(n.activeUntil),
            active: n.activeUntil > now,
          }))}
        />
      </div>
    </div>
  );
}
