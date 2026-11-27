import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getProductForEdit } from "@/lib/queries/admin-catalog";
import { idSchema } from "@/lib/validation/payment-method";
import { quotaToForm } from "@/lib/validation/product";
import { ProductForm } from "../../ProductForm";

export const metadata: Metadata = { title: "Edit Produk | Admin PulsaKu" };

export default async function EditProductPage({ params }: PageProps<"/admin/produk/[id]/edit">) {
  await requireAdmin();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const [product, categories] = await Promise.all([getProductForEdit(id.data), getCategories()]);
  if (!product) notFound();
  const quota = product.quotaMb ? quotaToForm(product.quotaMb) : { quota: "", quotaUnit: "GB" as const };

  return (
    <div className="flex max-w-4xl flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Produk", href: "/admin/produk" }, { label: "Edit Produk" }]}
        title="Edit Produk"
        description={product.name}
      />
      <ProductForm
        categories={categories}
        initial={{
          id: product.id,
          type: product.type,
          categoryId: String(product.categoryId),
          name: product.name,
          nominal: product.nominal ? String(product.nominal) : "",
          quota: String(quota.quota),
          quotaUnit: quota.quotaUnit,
          validityDays: String(product.validityDays),
          price: String(product.price),
          isActive: product.isActive,
        }}
      />
    </div>
  );
}
