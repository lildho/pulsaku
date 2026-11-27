import type { Metadata } from "next";
import { ActiveToggle } from "@/components/admin/ActiveToggle";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { getAdminPaymentMethods } from "@/lib/queries/admin-catalog";
import { deletePaymentMethodAction, togglePaymentMethodAction } from "./actions";
import { PaymentMethodDialog } from "./PaymentMethodDialog";

export const metadata: Metadata = { title: "Metode Pembayaran | Admin PulsaKu" };

const methodIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("qris")) return "qr_code_2";
  if (n.includes("wallet")) return "account_balance_wallet";
  return "account_balance";
};

export default async function PaymentMethodsPage() {
  await requireAdmin();
  const methods = await getAdminPaymentMethods();
  const activeCount = methods.filter((m) => m.isActive).length;

  return (
    <div className="flex flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Metode Pembayaran" }]}
        title="Metode Pembayaran"
        description="Kelola metode pembayaran yang dapat dipilih pelanggan di halaman checkout. Hanya metode aktif yang ditampilkan."
        actions={<PaymentMethodDialog />}
      />

      <section className="card overflow-hidden" aria-label="Daftar metode pembayaran">
        {methods.length === 0 ? (
          <div className="p-space-lg">
            <EmptyState icon="credit_card_off" title="Belum ada metode pembayaran" description="Tambahkan metode agar pelanggan dapat membayar." />
          </div>
        ) : (
          <>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low text-label-md uppercase tracking-wider text-on-surface-variant">
                  <th scope="col" className="px-space-md py-3 font-semibold">Metode</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Dipakai</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Status</th>
                  <th scope="col" className="px-space-md py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low text-body-md text-on-surface">
                {methods.map((m) => (
                  <tr key={m.id} className="transition-colors hover:bg-surface-container-low/50">
                    <td className="px-space-md py-space-md">
                      <div className="flex items-center gap-space-sm">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary-container">
                          <span className="material-symbols-outlined text-[22px]" aria-hidden>
                            {methodIcon(m.name)}
                          </span>
                        </span>
                        <span className="font-semibold">{m.name}</span>
                      </div>
                    </td>
                    <td className="tnum px-space-md py-space-md text-on-surface-variant">{m.transactionCount} transaksi</td>
                    <td className="px-space-md py-space-md">
                      <ActiveToggle id={m.id} isActive={m.isActive} action={togglePaymentMethodAction} label={m.name} />
                    </td>
                    <td className="px-space-md py-space-md">
                      <div className="flex items-center justify-end gap-1">
                        <PaymentMethodDialog method={m} />
                        <ConfirmDelete id={m.id} itemName={m.name} title="Hapus Metode Pembayaran" action={deletePaymentMethodAction} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-surface-container px-space-md py-space-sm text-body-sm text-on-surface-variant">
              <span className="tnum font-semibold text-on-surface">{methods.length}</span> metode pembayaran,{" "}
              <span className="tnum font-semibold text-on-surface">{activeCount}</span> aktif di checkout
            </p>
          </>
        )}
      </section>
    </div>
  );
}
