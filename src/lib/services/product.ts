import "server-only";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { type ProductFormInput, toProductData } from "@/lib/validation/product";

// Admin product and category management (FR-PRD-01..04). Callers check
// requireAdmin first; these functions only enforce the data rules.

export type AdminResult = { ok: true } | { ok: false; message: string; field?: string };

const isPrismaError = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

const PRODUCT_IN_USE = "Produk sudah memiliki transaksi dan tidak dapat dihapus. Nonaktifkan produk ini sebagai gantinya.";
const CATEGORY_TAKEN = "Nama kategori sudah dipakai";

async function categoryExists(categoryId: number) {
  return (await prisma.productCategory.count({ where: { id: categoryId } })) > 0;
}

export async function createProduct(input: ProductFormInput): Promise<AdminResult & { id?: number }> {
  if (!(await categoryExists(input.categoryId))) return { ok: false, field: "categoryId", message: "Kategori tidak ditemukan" };
  const product = await prisma.product.create({ data: toProductData(input), select: { id: true } });
  return { ok: true, id: product.id };
}

/** Stored type of a product, used by the edit form (its type input is disabled). */
export async function getProductType(id: number) {
  const product = await prisma.product.findUnique({ where: { id }, select: { type: true } });
  return product?.type ?? null;
}

/** FR-PRD-02: the type cannot change in edit mode; the stored type wins. */
export async function updateProduct(id: number, input: ProductFormInput): Promise<AdminResult> {
  const existing = await prisma.product.findUnique({ where: { id }, select: { type: true } });
  if (!existing) return { ok: false, message: "Produk tidak ditemukan" };
  if (existing.type !== input.type) return { ok: false, field: "type", message: "Jenis produk tidak dapat diubah" };
  if (!(await categoryExists(input.categoryId))) return { ok: false, field: "categoryId", message: "Kategori tidak ditemukan" };
  await prisma.product.update({ where: { id }, data: toProductData(input) });
  return { ok: true };
}

/** FR-PRD-01: toggle straight from the table. Inactive products leave the catalog. */
export async function setProductActive(id: number, isActive: boolean): Promise<AdminResult> {
  const updated = await prisma.product.updateMany({ where: { id }, data: { isActive } });
  return updated.count === 1 ? { ok: true } : { ok: false, message: "Produk tidak ditemukan" };
}

/** FR-PRD-03: rejected once the product has any transaction. */
export async function deleteProduct(id: number): Promise<AdminResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id }, select: { _count: { select: { transactions: true } } } });
      if (!product) return { ok: false, message: "Produk tidak ditemukan" };
      if (product._count.transactions > 0) return { ok: false, message: PRODUCT_IN_USE };
      await tx.product.delete({ where: { id } });
      return { ok: true };
    });
  } catch (error) {
    // A transaction created between the check and the delete trips the foreign key.
    if (isPrismaError(error, "P2003")) return { ok: false, message: PRODUCT_IN_USE };
    throw error;
  }
}

/** FR-PRD-04 */
export async function createCategory(name: string): Promise<AdminResult> {
  try {
    await prisma.productCategory.create({ data: { name } });
    return { ok: true };
  } catch (error) {
    if (isPrismaError(error, "P2002")) return { ok: false, field: "name", message: CATEGORY_TAKEN };
    throw error;
  }
}

export async function renameCategory(id: number, name: string): Promise<AdminResult> {
  try {
    const updated = await prisma.productCategory.updateMany({ where: { id }, data: { name } });
    return updated.count === 1 ? { ok: true } : { ok: false, message: "Kategori tidak ditemukan" };
  } catch (error) {
    if (isPrismaError(error, "P2002")) return { ok: false, field: "name", message: CATEGORY_TAKEN };
    throw error;
  }
}

/** FR-PRD-04: a category that still has products cannot be deleted. */
export async function deleteCategory(id: number): Promise<AdminResult> {
  const IN_USE = "Kategori masih memiliki produk dan tidak dapat dihapus";
  try {
    return await prisma.$transaction(async (tx) => {
      const category = await tx.productCategory.findUnique({ where: { id }, select: { _count: { select: { products: true } } } });
      if (!category) return { ok: false, message: "Kategori tidak ditemukan" };
      if (category._count.products > 0) return { ok: false, message: IN_USE };
      await tx.productCategory.delete({ where: { id } });
      return { ok: true };
    });
  } catch (error) {
    if (isPrismaError(error, "P2003")) return { ok: false, message: IN_USE };
    throw error;
  }
}
