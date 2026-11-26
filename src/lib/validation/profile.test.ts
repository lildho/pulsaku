import { describe, expect, it } from "vitest";
import { fieldErrors } from "./auth";
import { addNumberSchema, changePasswordSchema, numberIdSchema, updateNameSchema } from "./profile";

describe("updateNameSchema", () => {
  it("trims and enforces length", () => {
    expect(updateNameSchema.parse({ name: "  Budi Santoso " }).name).toBe("Budi Santoso");
    expect(updateNameSchema.safeParse({ name: "B" }).success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  const base = { currentPassword: "lama12345", newPassword: "baru12345", confirmPassword: "baru12345" };

  it("accepts a valid change", () => {
    expect(changePasswordSchema.safeParse(base).success).toBe(true);
  });

  it("requires the old password", () => {
    const r = changePasswordSchema.safeParse({ ...base, currentPassword: "" });
    expect(fieldErrors(r.error!).currentPassword).toBe("Password lama wajib diisi");
  });

  it("rejects short, mismatched or unchanged passwords", () => {
    expect(fieldErrors(changePasswordSchema.safeParse({ ...base, newPassword: "pendek", confirmPassword: "pendek" }).error!).newPassword).toBe(
      "Password minimal 8 karakter",
    );
    expect(fieldErrors(changePasswordSchema.safeParse({ ...base, confirmPassword: "lain12345" }).error!).confirmPassword).toBe(
      "Konfirmasi password tidak sama",
    );
    expect(
      fieldErrors(changePasswordSchema.safeParse({ ...base, newPassword: "lama12345", confirmPassword: "lama12345" }).error!).newPassword,
    ).toBe("Password baru harus berbeda dari password lama");
  });
});

describe("addNumberSchema", () => {
  it("normalizes and validates the number", () => {
    expect(addNumberSchema.parse({ phone: "+62 857-1111-2222" }).phone).toBe("085711112222");
    expect(addNumberSchema.safeParse({ phone: "12345" }).success).toBe(false);
  });
});

describe("numberIdSchema", () => {
  it("coerces positive integers only", () => {
    expect(numberIdSchema.parse("12")).toBe(12);
    expect(numberIdSchema.safeParse("abc").success).toBe(false);
    expect(numberIdSchema.safeParse("-1").success).toBe(false);
    expect(numberIdSchema.safeParse("1.5").success).toBe(false);
  });
});
