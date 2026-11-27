"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCustomer } from "@/lib/auth";
import { getCustomerTransaction } from "@/lib/queries/catalog";
import {
  ALREADY_PROCESSED,
  cancelTransaction,
  createTransaction,
  failTransaction,
  payTransaction,
} from "@/lib/services/transaction";
import { fieldErrors } from "@/lib/validation/auth";
import { createTransactionSchema, invoiceNoSchema, payTransactionSchema } from "@/lib/validation/transaction";

export type PurchaseState = {
  message?: string;
  errors?: Record<string, string>;
};

// Balance, active-until and packages appear on several customer pages.
const refresh = () => revalidatePath("/", "layout");
const invoicePath = (invoiceNo: string) => `/transaksi/${invoiceNo}`;

/** FR-BUY-04: "Lanjut ke Pembayaran" / "Beli" creates a PENDING transaction. */
export async function createPurchaseAction(_prev: PurchaseState, formData: FormData): Promise<PurchaseState> {
  const user = await requireCustomer();
  const parsed = createTransactionSchema.safeParse({
    phoneNumberId: formData.get("phoneNumberId"),
    productId: formData.get("productId"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  // Ownership of the number and product availability are checked in the service.
  const result = await createTransaction({ userId: user.id, ...parsed.data });
  if (!result.ok) return { message: result.message };
  redirect(`/checkout/${result.invoiceNo}`);
}

/** FR-PAY-02: simulated payment, always succeeds, then the PAID rules run. */
export async function payAction(_prev: PurchaseState, formData: FormData): Promise<PurchaseState> {
  const user = await requireCustomer();
  const parsed = payTransactionSchema.safeParse({
    invoiceNo: formData.get("invoiceNo"),
    paymentMethodId: formData.get("paymentMethodId"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const { invoiceNo, paymentMethodId } = parsed.data;
  const result = await payTransaction(invoiceNo, { userId: user.id, paymentMethodId });
  // A repeated click finds the transaction already processed (FR-PAY-06);
  // the invoice page then shows its real status.
  if (!result.ok && result.message !== ALREADY_PROCESSED) return { message: result.message };
  refresh();
  redirect(invoicePath(invoiceNo));
}

/** FR-PAY-03: cancel, then return to the page the purchase started from. */
export async function cancelAction(formData: FormData): Promise<void> {
  const user = await requireCustomer();
  const invoiceNo = invoiceNoSchema.safeParse(formData.get("invoiceNo"));
  if (!invoiceNo.success) redirect("/dashboard");

  const trx = await getCustomerTransaction(user.id, invoiceNo.data);
  if (!trx) redirect("/dashboard");

  const result = await cancelTransaction(invoiceNo.data, { userId: user.id });
  refresh();
  if (!result.ok) redirect(invoicePath(invoiceNo.data));
  const origin = trx.product.type === "PULSA" ? "/beli-pulsa" : "/paket-data";
  redirect(`${origin}?nomor=${trx.phoneNumber.id}`);
}

/** FR-PAY-04: demo-only "Simulasi pembayaran gagal". */
export async function failAction(formData: FormData): Promise<void> {
  const user = await requireCustomer();
  const invoiceNo = invoiceNoSchema.safeParse(formData.get("invoiceNo"));
  if (!invoiceNo.success) redirect("/dashboard");
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") redirect(`/checkout/${invoiceNo.data}`);

  await failTransaction(invoiceNo.data, { userId: user.id });
  refresh();
  redirect(invoicePath(invoiceNo.data));
}
