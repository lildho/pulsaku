import { describe, expect, it } from "vitest";
import { fieldErrors, loginSchema, registerSchema } from "./auth";

const valid = {
  name: "Rina Putri",
  email: "  Rina@Example.COM ",
  phone: "+62 812-9999-0000",
  password: "rahasia123",
  confirmPassword: "rahasia123",
};

describe("registerSchema", () => {
  it("normalizes email and phone", () => {
    const parsed = registerSchema.parse(valid);
    expect(parsed.email).toBe("rina@example.com");
    expect(parsed.phone).toBe("081299990000");
  });

  it("reports per-field errors", () => {
    const result = registerSchema.safeParse({
      name: "R",
      email: "bukan-email",
      phone: "0712",
      password: "pendek",
      confirmPassword: "beda",
    });
    expect(result.success).toBe(false);
    const errors = fieldErrors(result.error!);
    expect(errors.name).toBe("Nama minimal 2 karakter");
    expect(errors.email).toBe("Format email tidak valid");
    expect(errors.phone).toMatch(/diawali 08/);
    expect(errors.password).toBe("Password minimal 8 karakter");
  });

  it("rejects mismatched confirmation", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "lain12345" });
    expect(result.success).toBe(false);
    expect(fieldErrors(result.error!).confirmPassword).toBe("Konfirmasi password tidak sama");
  });

  it("rejects passwords longer than 72 characters", () => {
    const long = "a".repeat(73);
    const result = registerSchema.safeParse({ ...valid, password: long, confirmPassword: long });
    expect(result.success).toBe(false);
  });

  it("rejects missing fields", () => {
    const result = registerSchema.safeParse({});
    expect(result.success).toBe(false);
    expect(fieldErrors(result.error!).email).toBe("Email wajib diisi");
  });
});

describe("loginSchema", () => {
  it("lowercases email and requires password", () => {
    expect(loginSchema.parse({ email: "BUDI@pulsaku.test", password: "x" }).email).toBe(
      "budi@pulsaku.test",
    );
    expect(loginSchema.safeParse({ email: "budi@pulsaku.test", password: "" }).success).toBe(false);
  });
});
