"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { setCustomerActive } from "@/lib/services/user";
import { idSchema } from "@/lib/validation/payment-method";

/** FR-USR-01/02: toggle a customer's account from the table. */
export async function toggleUserAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) redirect("/admin/pengguna?pesan=tidak-valid");

  const result = await setCustomerActive(admin.id, id.data, formData.get("isActive") === "true");
  revalidatePath("/", "layout");
  if (!result.ok) redirect("/admin/pengguna?pesan=tidak-valid");
}
