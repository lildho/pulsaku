import type { Metadata } from "next";
import { requireCustomer } from "@/lib/auth";

export const metadata: Metadata = { title: "Beranda | PulsaKu" };

// Fase 2 placeholder. Cards, number switcher and recent transactions come in Fase 3.
export default async function DashboardPage() {
  const user = await requireCustomer();
  const firstName = user.name.split(" ")[0];

  return (
    <div className="mx-auto max-w-7xl px-margin-mobile py-space-xl md:px-margin">
      <h1 className="text-display-lg-mobile text-on-surface md:text-display-lg">Halo, {firstName} 👋</h1>
      <p className="mt-space-xs text-body-lg text-on-surface-variant">
        Kelola pulsa, kuota, dan pantau paket aktif untuk nomor milikmu.
      </p>
    </div>
  );
}
