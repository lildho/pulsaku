"use server";

import { revalidatePath } from "next/cache";
import { requireCustomer } from "@/lib/auth";
import { addPhoneNumber, deletePhoneNumber } from "@/lib/services/phone-number";
import { changePassword, updateName } from "@/lib/services/user";
import { fieldErrors } from "@/lib/validation/auth";
import { addNumberSchema, changePasswordSchema, numberIdSchema, updateNameSchema } from "@/lib/validation/profile";

export type ActionState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

// Name and numbers also appear in the navbar, so refresh the whole layout.
const refresh = () => revalidatePath("/", "layout");

export async function updateNameAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireCustomer();
  const values = { name: text(formData, "name") };
  const parsed = updateNameSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  await updateName(user.id, parsed.data.name);
  refresh();
  return { ok: true, message: "Nama berhasil diperbarui", values: { name: parsed.data.name } };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireCustomer();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: text(formData, "currentPassword"),
    newPassword: text(formData, "newPassword"),
    confirmPassword: text(formData, "confirmPassword"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const result = await changePassword(user.id, parsed.data);
  if (!result.ok) return { errors: { [result.field]: result.message } };
  return { ok: true, message: "Password berhasil diubah" };
}

export async function addNumberAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireCustomer();
  const values = { phone: text(formData, "phone") };
  const parsed = addNumberSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = await addPhoneNumber(user.id, parsed.data.phone);
  if (!result.ok) return { errors: { phone: result.message }, values };
  refresh();
  return { ok: true, message: "Nomor berhasil ditambahkan" };
}

export async function deleteNumberAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireCustomer();
  const id = numberIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { message: "Nomor tidak valid" };

  // Ownership is enforced inside deletePhoneNumber (filters by user.id).
  const result = await deletePhoneNumber(user.id, id.data);
  if (!result.ok) return { message: result.message };
  refresh();
  return { ok: true, message: "Nomor berhasil dihapus" };
}
