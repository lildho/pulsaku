import { z } from "zod";
import { nameSchema, passwordSchema, phoneSchema } from "@/lib/validation/auth";

export const updateNameSchema = z.object({ name: nameSchema });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string({ error: "Password lama wajib diisi" }).min(1, "Password lama wajib diisi"),
    newPassword: passwordSchema,
    confirmPassword: z.string({ error: "Konfirmasi password wajib diisi" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Password baru harus berbeda dari password lama",
    path: ["newPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const addNumberSchema = z.object({ phone: phoneSchema });

export const numberIdSchema = z.coerce
  .number({ error: "Nomor tidak valid" })
  .int("Nomor tidak valid")
  .positive("Nomor tidak valid");
