import "server-only";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import type { AdminResult } from "@/lib/services/product";

// FR-PM-01: CRUD with an active toggle. Only active methods reach checkout
// (getActivePaymentMethods); payTransaction re-checks isActive on payment.

const NAME_TAKEN = "Nama metode pembayaran sudah dipakai";
const IN_USE = "Metode pembayaran sudah dipakai transaksi dan tidak dapat dihapus. Nonaktifkan sebagai gantinya.";

const isPrismaError = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

export async function createPaymentMethod(name: string, isActive: boolean): Promise<AdminResult> {
  try {
    await prisma.paymentMethod.create({ data: { name, isActive } });
    return { ok: true };
  } catch (error) {
    if (isPrismaError(error, "P2002")) return { ok: false, field: "name", message: NAME_TAKEN };
    throw error;
  }
}

export async function renamePaymentMethod(id: number, name: string): Promise<AdminResult> {
  try {
    const updated = await prisma.paymentMethod.updateMany({ where: { id }, data: { name } });
    return updated.count === 1 ? { ok: true } : { ok: false, message: "Metode pembayaran tidak ditemukan" };
  } catch (error) {
    if (isPrismaError(error, "P2002")) return { ok: false, field: "name", message: NAME_TAKEN };
    throw error;
  }
}

export async function setPaymentMethodActive(id: number, isActive: boolean): Promise<AdminResult> {
  const updated = await prisma.paymentMethod.updateMany({ where: { id }, data: { isActive } });
  return updated.count === 1 ? { ok: true } : { ok: false, message: "Metode pembayaran tidak ditemukan" };
}

export async function deletePaymentMethod(id: number): Promise<AdminResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      const method = await tx.paymentMethod.findUnique({ where: { id }, select: { _count: { select: { transactions: true } } } });
      if (!method) return { ok: false, message: "Metode pembayaran tidak ditemukan" };
      if (method._count.transactions > 0) return { ok: false, message: IN_USE };
      await tx.paymentMethod.delete({ where: { id } });
      return { ok: true };
    });
  } catch (error) {
    if (isPrismaError(error, "P2003")) return { ok: false, message: IN_USE };
    throw error;
  }
}
