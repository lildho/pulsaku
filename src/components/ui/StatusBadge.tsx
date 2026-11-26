import type { TransactionStatus } from "@/generated/prisma/client";

// Badge styles from design/riwayat_transaksi_pulsaku (Berhasil, Gagal);
// Menunggu and Dibatalkan follow the same shape with the matching tokens.
const styles: Record<TransactionStatus, { label: string; icon: string; className: string }> = {
  PAID: { label: "Berhasil", icon: "check_circle", className: "bg-tertiary-fixed text-tertiary" },
  PENDING: { label: "Menunggu", icon: "schedule", className: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  FAILED: { label: "Gagal", icon: "cancel", className: "bg-error-container text-on-error-container" },
  CANCELLED: { label: "Dibatalkan", icon: "block", className: "bg-surface-container-high text-on-surface-variant" },
};

export const statusLabel = (status: TransactionStatus) => styles[status].label;

export function StatusBadge({ status }: { status: TransactionStatus }) {
  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-label-sm font-semibold ${s.className}`}
    >
      <span className="material-symbols-outlined text-[14px]" aria-hidden>
        {s.icon}
      </span>
      {s.label}
    </span>
  );
}
