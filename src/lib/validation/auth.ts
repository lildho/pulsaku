import { z } from "zod";
import { isValidPhone, normalizePhone } from "@/lib/phone";

// bcrypt ignores input past 72 bytes, so cap the length to avoid silent truncation.
const PASSWORD_MAX = 72;

const email = z
  .string({ error: "Email wajib diisi" })
  .trim()
  .toLowerCase()
  .min(1, "Email wajib diisi")
  .pipe(z.email("Format email tidak valid"));

export const phoneSchema = z
  .string({ error: "Nomor HP wajib diisi" })
  .trim()
  .min(1, "Nomor HP wajib diisi")
  .transform(normalizePhone)
  .refine(isValidPhone, "Nomor HP harus diawali 08 dan terdiri dari 10 sampai 13 digit");

export const nameSchema = z
  .string({ error: "Nama wajib diisi" })
  .trim()
  .min(2, "Nama minimal 2 karakter")
  .max(100, "Nama maksimal 100 karakter");

export const passwordSchema = z
  .string({ error: "Password wajib diisi" })
  .min(8, "Password minimal 8 karakter")
  .max(PASSWORD_MAX, `Password maksimal ${PASSWORD_MAX} karakter`);

export const registerSchema = z
  .object({
    name: nameSchema,
    email,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string({ error: "Konfirmasi password wajib diisi" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Password wajib diisi" }).min(1, "Password wajib diisi"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Field errors keyed by field name, first message only. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    result[key] ??= issue.message;
  }
  return result;
}
