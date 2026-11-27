import { z } from "zod";

// FR-PRD-02: product form. Fields that do not apply to the chosen type are
// dropped (nominal for PAKET, quota for PULSA) and stored as null.

export const MB_PER_GB = 1024;
const MAX_INT = 2_000_000_000;

const positiveInt = (label: string) =>
  z.coerce
    .number({ error: `${label} wajib diisi` })
    .int(`${label} harus bilangan bulat`)
    .positive(`${label} harus lebih dari 0`)
    .max(MAX_INT, `${label} terlalu besar`);

const nameSchema = (label: string, max: number) =>
  z
    .string({ error: `${label} wajib diisi` })
    .trim()
    .min(1, `${label} wajib diisi`)
    .max(max, `${label} maksimal ${max} karakter`);

const base = {
  categoryId: z.coerce.number({ error: "Pilih kategori" }).int("Pilih kategori").positive("Pilih kategori"),
  name: nameSchema("Nama produk", 100),
  validityDays: positiveInt("Masa berlaku").max(3650, "Masa berlaku maksimal 3650 hari"),
  price: positiveInt("Harga jual"),
  isActive: z.boolean(),
};

const pulsa = z.object({ type: z.literal("PULSA"), ...base, nominal: positiveInt("Nominal") });

const paket = z.object({
  type: z.literal("PAKET"),
  ...base,
  quota: positiveInt("Kuota"),
  quotaUnit: z.enum(["MB", "GB"], { error: "Pilih satuan kuota" }),
});

export const productFormSchema = z.discriminatedUnion("type", [pulsa, paket], {
  error: "Pilih jenis produk",
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

/** Row values for Prisma: irrelevant fields are null, quota is stored in MB. */
export function toProductData(input: ProductFormInput) {
  const common = {
    categoryId: input.categoryId,
    name: input.name,
    validityDays: input.validityDays,
    price: input.price,
    isActive: input.isActive,
  };
  if (input.type === "PULSA") return { ...common, type: input.type, nominal: input.nominal, quotaMb: null };
  const quotaMb = input.quotaUnit === "GB" ? input.quota * MB_PER_GB : input.quota;
  return { ...common, type: input.type, nominal: null, quotaMb };
}

/** Splits stored MB into the form's value and unit (GB when it divides evenly). */
export function quotaToForm(quotaMb: number): { quota: number; quotaUnit: "MB" | "GB" } {
  return quotaMb % MB_PER_GB === 0 ? { quota: quotaMb / MB_PER_GB, quotaUnit: "GB" } : { quota: quotaMb, quotaUnit: "MB" };
}

export const categoryNameSchema = nameSchema("Nama kategori", 50);

