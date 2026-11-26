"use server";

import { redirect } from "next/navigation";
import { homeFor } from "@/lib/auth";
import { authenticate, registerUser } from "@/lib/services/user";
import { createSession, deleteSession } from "@/lib/session";
import { fieldErrors, loginSchema, registerSchema } from "@/lib/validation/auth";

export type FormState = {
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const parsed = loginSchema.safeParse({ email: values.email, password: text(formData, "password") });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = await authenticate(parsed.data);
  if (!result.ok) {
    return {
      message:
        result.reason === "inactive"
          ? "Akun Anda dinonaktifkan. Hubungi admin untuk mengaktifkan kembali."
          : "Email atau password salah",
      values,
    };
  }

  await createSession({ userId: result.userId, role: result.role });
  redirect(homeFor(result.role));
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
  };
  const parsed = registerSchema.safeParse({
    ...values,
    password: text(formData, "password"),
    confirmPassword: text(formData, "confirmPassword"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = await registerUser(parsed.data);
  if (!result.ok) return { errors: { [result.field]: result.message }, values };

  redirect("/login?pesan=terdaftar");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
