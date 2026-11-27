"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ALREADY_PROCESSED, cancelTransaction, failTransaction, payTransaction } from "@/lib/services/transaction";
import { safeReturnPath } from "@/lib/validation/admin";
import { invoiceNoSchema } from "@/lib/validation/transaction";

// FR-TRX-02: Konfirmasi runs the same payTransaction as the customer checkout,
// so the PAID rules have one implementation. Only PENDING can change.
const OPERATIONS = {
  konfirmasi: (invoiceNo: string) => payTransaction(invoiceNo),
  gagal: (invoiceNo: string) => failTransaction(invoiceNo),
  batalkan: (invoiceNo: string) => cancelTransaction(invoiceNo),
} as const;

type Operation = keyof typeof OPERATIONS;

const withMessage = (path: string, pesan: string) => `${path}${path.includes("?") ? "&" : "?"}pesan=${pesan}`;

export async function updateTransactionStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const back = safeReturnPath(formData.get("back"), "/admin/transaksi");
  const invoiceNo = invoiceNoSchema.safeParse(formData.get("invoiceNo"));
  const op = formData.get("op");
  if (!invoiceNo.success || typeof op !== "string" || !(op in OPERATIONS)) redirect(withMessage(back, "tidak-valid"));

  const result = await OPERATIONS[op as Operation](invoiceNo.data);
  revalidatePath("/", "layout");
  if (!result.ok) redirect(withMessage(back, result.message === ALREADY_PROCESSED ? "sudah-diproses" : "tidak-ditemukan"));
  redirect(withMessage(back, op));
}
