import { describe, expect, it } from "vitest";
import { createTransactionSchema, invoiceNoSchema, payTransactionSchema } from "./transaction";

describe("transaction schemas", () => {
  it("coerces form ids", () => {
    expect(createTransactionSchema.parse({ phoneNumberId: "3", productId: "7" })).toEqual({ phoneNumberId: 3, productId: 7 });
  });

  it("rejects missing selections with field messages", () => {
    const result = createTransactionSchema.safeParse({ phoneNumberId: "", productId: "abc" });
    expect(result.success).toBe(false);
    const messages = result.error!.issues.map((i) => i.message);
    expect(messages).toContain("Pilih nomor tujuan");
    expect(messages).toContain("Pilih produk yang ingin dibeli");
  });

  it("requires a payment method and a well-formed invoice", () => {
    expect(payTransactionSchema.safeParse({ invoiceNo: "INV-20261127-0001", paymentMethodId: "1" }).success).toBe(true);
    expect(payTransactionSchema.safeParse({ invoiceNo: "INV-20261127-0001", paymentMethodId: null }).success).toBe(false);
    expect(invoiceNoSchema.safeParse("INV-1; DROP").success).toBe(false);
  });
});
