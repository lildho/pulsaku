import { requireAdmin } from "@/lib/auth";

// Fase 2 placeholder. KPI cards, charts and tables come in Fase 8.
export default async function AdminDashboardPage() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-space-lg p-margin">
      <div className="flex flex-col">
        <div className="mb-space-xs flex items-center gap-space-xs text-label-sm uppercase tracking-wider text-outline">
          <span>Admin</span>
          <span className="material-symbols-outlined text-[14px]" aria-hidden>
            chevron_right
          </span>
          <span className="font-bold text-primary">Dashboard Utama</span>
        </div>
        <h1 className="text-display-lg font-bold tracking-tight text-on-surface">Dashboard Ikhtisar Penjualan</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Pantau performa transaksi dan pendapatan. Isi dashboard dikerjakan di Fase 8.
        </p>
      </div>
    </div>
  );
}
