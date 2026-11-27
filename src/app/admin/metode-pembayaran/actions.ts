"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  createPaymentMethod,
  deletePaymentMethod,
  renamePaymentMethod,
  setPaymentMethodActive,
} from "@/lib/services/payment-method";
import { idSchema, paymentMethodNameSchema } from "@/lib/validation/payment-method";
import type { AdminFormState } from "../produk/actions";

const refresh = () => revalidatePath("/", "layout");

/** FR-PM-01: add (no id) or rename (id) a payment method. */
export async function savePaymentMethodAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const raw = formData.get("name");
  const values = { name: typeof raw === "string" ? raw : "" };
  const rawId = formData.get("id");
  const id = rawId ? idSchema.safeParse(rawId) : null;
  if (id && !id.success) return { message: "Metode pembayaran tidak valid" };

  const name = paymentMethodNameSchema.safeParse(values.name);
  if (!name.success) return { errors: { name: name.error.issues[0]!.message }, values };

  const result = id
    ? await renamePaymentMethod(id.data, name.data)
    : await createPaymentMethod(name.data, formData.get("isActive") === "on");
  if (!result.ok) return { errors: { name: result.message }, values };
  refresh();
  return { ok: true, message: id ? "Metode pembayaran diperbarui" : "Metode pembayaran ditambahkan" };
}

export async function togglePaymentMethodAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  await setPaymentMethodActive(id.data, formData.get("isActive") === "true");
  refresh();
}

export async function deletePaymentMethodAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { message: "Metode pembayaran tidak valid" };
  const result = await deletePaymentMethod(id.data);
  if (!result.ok) return { message: result.message };
  refresh();
  return { ok: true, message: "Metode pembayaran dihapus" };
}
