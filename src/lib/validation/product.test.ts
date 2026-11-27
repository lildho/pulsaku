import { describe, expect, it } from "vitest";
import { productFormSchema, quotaToForm, toProductData } from "./product";

const common = { categoryId: "2", name: "  Internet Harian 2 GB ", validityDays: "1", price: "7000", isActive: true };

describe("productFormSchema", () => {
  it("keeps only PULSA fields and drops quota", () => {
    const parsed = productFormSchema.parse({ ...common, type: "PULSA", nominal: "15000", quota: "5", quotaUnit: "GB" });
    expect(toProductData(parsed)).toEqual({
      type: "PULSA",
      categoryId: 2,
      name: "Internet Harian 2 GB",
      validityDays: 1,
      price: 7000,
      isActive: true,
      nominal: 15000,
      quotaMb: null,
    });
  });

  it("stores PAKET quota in MB and drops nominal", () => {
    const gb = productFormSchema.parse({ ...common, type: "PAKET", quota: "2", quotaUnit: "GB", nominal: "999" });
    expect(toProductData(gb)).toMatchObject({ type: "PAKET", quotaMb: 2048, nominal: null });
    const mb = productFormSchema.parse({ ...common, type: "PAKET", quota: "500", quotaUnit: "MB" });
    expect(toProductData(mb).quotaMb).toBe(500);
  });

  it("requires price, validity and the type-specific field to be more than 0", () => {
    const result = productFormSchema.safeParse({ ...common, type: "PULSA", price: "0", validityDays: "-1", nominal: "" });
    expect(result.success).toBe(false);
    const paths = result.error!.issues.map((i) => i.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["price", "validityDays", "nominal"]));
  });

  it("rejects a missing type and decimals", () => {
    expect(productFormSchema.safeParse({ ...common }).success).toBe(false);
    expect(productFormSchema.safeParse({ ...common, type: "PULSA", nominal: "10000", price: "10500.5" }).success).toBe(false);
  });
});

describe("quotaToForm", () => {
  it("uses GB when the MB value divides evenly", () => {
    expect(quotaToForm(20480)).toEqual({ quota: 20, quotaUnit: "GB" });
    expect(quotaToForm(1500)).toEqual({ quota: 1500, quotaUnit: "MB" });
  });
});
