"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getProductType,
  renameCategory,
  setProductActive,
  updateProduct,
} from "@/lib/services/product";
import { fieldErrors } from "@/lib/validation/auth";
import { idSchema } from "@/lib/validation/payment-method";
import { categoryNameSchema, productFormSchema } from "@/lib/validation/product";

export type AdminFormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

// Product changes show up in the customer catalog right away (Fase 6 criterion).
const refresh = () => revalidatePath("/", "layout");

/** FR-PRD-02: create (no id) or edit (id) a product. */
export async function saveProductAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const rawId = text(formData, "id");
  const id = rawId ? idSchema.safeParse(rawId) : null;
  if (id && !id.success) return { message: "Produk tidak valid" };

  const values = {
    type: text(formData, "type"),
    categoryId: text(formData, "categoryId"),
    name: text(formData, "name"),
    nominal: text(formData, "nominal"),
    quota: text(formData, "quota"),
    quotaUnit: text(formData, "quotaUnit") || "GB",
    validityDays: text(formData, "validityDays"),
    price: text(formData, "price"),
    isActive: formData.get("isActive") === "on" ? "on" : "",
  };

  // In edit mode the type input is disabled; the stored type is authoritative.
  if (id) {
    const type = await getProductType(id.data);
    if (!type) return { message: "Produk tidak ditemukan", values };
    values.type = type;
  }

  const parsed = productFormSchema.safeParse({ ...values, isActive: values.isActive === "on" });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = id ? await updateProduct(id.data, parsed.data) : await createProduct(parsed.data);
  if (!result.ok) {
    return result.field ? { errors: { [result.field]: result.message }, values } : { message: result.message, values };
  }
  refresh();
  redirect(`/admin/produk?pesan=${id ? "diperbarui" : "ditambahkan"}`);
}

/** FR-PRD-01: toggle active straight from the table. */
export async function toggleProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  await setProductActive(id.data, formData.get("isActive") === "true");
  refresh();
}

/** FR-PRD-03 */
export async function deleteProductAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { message: "Produk tidak valid" };
  const result = await deleteProduct(id.data);
  if (!result.ok) return { message: result.message };
  refresh();
  return { ok: true, message: "Produk berhasil dihapus" };
}

/** FR-PRD-04: add a category (no id) or rename one (id). */
export async function saveCategoryAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const values = { name: text(formData, "name") };
  const rawId = text(formData, "id");
  const id = rawId ? idSchema.safeParse(rawId) : null;
  if (id && !id.success) return { message: "Kategori tidak valid" };

  const name = categoryNameSchema.safeParse(values.name);
  if (!name.success) return { errors: { name: name.error.issues[0]!.message }, values };

  const result = id ? await renameCategory(id.data, name.data) : await createCategory(name.data);
  if (!result.ok) return { errors: { name: result.message }, values };
  refresh();
  return { ok: true, message: id ? "Nama kategori diperbarui" : "Kategori ditambahkan" };
}

export async function deleteCategoryAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { message: "Kategori tidak valid" };
  const result = await deleteCategory(id.data);
  if (!result.ok) return { message: result.message };
  refresh();
  return { ok: true, message: "Kategori dihapus" };
}
