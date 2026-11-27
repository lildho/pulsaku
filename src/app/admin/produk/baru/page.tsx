import type { Metadata } from "next";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/queries/admin-catalog";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Tambah Produk | Admin PulsaKu" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await getCategories();

  return (
    <div className="flex max-w-4xl flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Produk", href: "/admin/produk" }, { label: "Tambah Produk Baru" }]}
        title="Tambah Produk Baru"
        description="Tambahkan produk pulsa atau paket data ke katalog pelanggan."
      />
      <ProductForm
        categories={categories}
        initial={{ type: "", categoryId: "", name: "", nominal: "", quota: "", quotaUnit: "GB", validityDays: "", price: "", isActive: true }}
      />
    </div>
  );
}
