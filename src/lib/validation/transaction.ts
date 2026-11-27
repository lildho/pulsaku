import { z } from "zod";

const id = (message: string) => z.coerce.number({ error: message }).int(message).positive(message);

export const createTransactionSchema = z.object({
  phoneNumberId: id("Pilih nomor tujuan"),
  productId: id("Pilih produk yang ingin dibeli"),
});

export const invoiceNoSchema = z.string().regex(/^INV-\d{8}-\d{4}$/, "Nomor invoice tidak valid");

export const payTransactionSchema = z.object({
  invoiceNo: invoiceNoSchema,
  paymentMethodId: id("Pilih metode pembayaran"),
});
