import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/customer/PageHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireCustomer } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { getPulsaProducts } from "@/lib/queries/catalog";
import { getCustomerNumbers, pickNumber } from "@/lib/queries/customer";
import { PulsaForm } from "./PulsaForm";

export const metadata: Metadata = { title: "Beli Pulsa | PulsaKu" };

export default async function BuyPulsaPage({ searchParams }: PageProps<"/beli-pulsa">) {
  const user = await requireCustomer();
  const { nomor } = await searchParams;
  const [numbers, products] = await Promise.all([getCustomerNumbers(user.id), getPulsaProducts()]);
  const selected = pickNumber(numbers, nomor);

  return (
    <div className="mx-auto w-full max-w-7xl px-margin-mobile py-space-lg md:px-margin">
      <PageHeading
        crumbs={[{ label: "Beli Pulsa" }]}
        title="Isi Ulang Pulsa Online"
        description="Pilih nomor tujuan dan nominal pulsa yang Anda inginkan."
      />

      {!selected ? (
        <EmptyState
          icon="sim_card"
          title="Belum ada nomor"
          description="Tambahkan nomor milikmu di halaman Profil sebelum membeli pulsa."
          action={
            <Link href="/profil" className="text-label-lg text-primary-container hover:underline">
              Ke Profil
            </Link>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState icon="bolt" title="Nominal belum tersedia" description="Belum ada nominal pulsa yang dijual saat ini." />
      ) : (
        <PulsaForm
          initialNumberId={selected.id}
          numbers={numbers.map((n) => ({
            id: n.id,
            label: formatPhone(n.number),
            detail: `Sisa pulsa ${formatRupiah(n.balance)} • Masa aktif hingga ${formatDate(n.activeUntil)}`,
          }))}
          products={products.map((p) => ({
            id: p.id,
            nominal: formatRupiah(p.nominal ?? 0),
            price: formatRupiah(p.price),
            validityDays: p.validityDays,
          }))}
        />
      )}
    </div>
  );
}
