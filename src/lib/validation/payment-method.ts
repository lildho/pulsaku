import { z } from "zod";

export const paymentMethodNameSchema = z
  .string({ error: "Nama metode wajib diisi" })
  .trim()
  .min(2, "Nama metode minimal 2 karakter")
  .max(50, "Nama metode maksimal 50 karakter");

export const idSchema = z.coerce.number({ error: "Data tidak valid" }).int("Data tidak valid").positive("Data tidak valid");
