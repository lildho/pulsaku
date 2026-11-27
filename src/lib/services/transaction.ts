import "server-only";
import { prisma } from "@/lib/db";
import { formatInvoiceNo, invoicePrefix, nextInvoiceSeq } from "@/lib/invoice";
import { Prisma, type TransactionStatus } from "@/generated/prisma/client";

// The only implementation of the transaction lifecycle (PRD section 5).
// Customer checkout and the admin Konfirmasi button both call payTransaction.
// Transitions are PENDING -> PAID | FAILED | CANCELLED; the last three are final.

const DAY_MS = 24 * 60 * 60 * 1000;
const INVOICE_ATTEMPTS = 5;

export const ALREADY_PROCESSED = "Transaksi sudah diproses";
const NOT_FOUND = "Transaksi tidak ditemukan";

export type ServiceResult<T = object> = ({ ok: true } & T) | { ok: false; message: string };

/** Restricts an operation to one customer's own transaction. Admin callers omit it. */
type Scope = { userId?: number };

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** PULSA rule: activeUntil = max(now, activeUntil) + validityDays. */
export function extendActiveUntil(now: Date, activeUntil: Date, days: number): Date {
  return addDays(activeUntil > now ? activeUntil : now, days);
}

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

/**
 * FR-BUY-04: creates a PENDING transaction whose amount copies the current
 * product price. Rejects inactive products and numbers the user does not own.
 * The invoice number is assigned inside the database transaction and retried
 * when a concurrent purchase took the same sequence (PRD section 5, rule 6).
 */
export async function createTransaction(input: {
  userId: number;
  phoneNumberId: number;
  productId: number;
}): Promise<ServiceResult<{ invoiceNo: string }>> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const phone = await tx.phoneNumber.findFirst({
          where: { id: input.phoneNumberId, userId: input.userId },
          select: { id: true },
        });
        if (!phone) return { ok: false as const, message: "Nomor tujuan tidak ditemukan" };

        const product = await tx.product.findFirst({
          where: { id: input.productId, isActive: true },
          select: { id: true, price: true },
        });
        if (!product) return { ok: false as const, message: "Produk tidak tersedia" };

        const now = new Date();
        const last = await tx.transaction.findFirst({
          where: { invoiceNo: { startsWith: invoicePrefix(now) } },
          orderBy: { invoiceNo: "desc" },
          select: { invoiceNo: true },
        });
        const invoiceNo = formatInvoiceNo(now, nextInvoiceSeq(last?.invoiceNo ?? null));

        await tx.transaction.create({
          data: {
            invoiceNo,
            userId: input.userId,
            phoneNumberId: phone.id,
            productId: product.id,
            amount: product.price,
            status: "PENDING",
            createdAt: now,
          },
        });
        return { ok: true as const, invoiceNo };
      });
    } catch (error) {
      if (isUniqueViolation(error) && attempt < INVOICE_ATTEMPTS) continue;
      throw error;
    }
  }
}

/**
 * FR-PAY-02 / FR-TRX-02: marks a PENDING transaction PAID and applies its
 * effect, all in one database transaction. The `updateMany ... status =
 * PENDING` guard makes it idempotent: a second call changes 0 rows and fails
 * with "Transaksi sudah diproses" before any effect is applied (FR-PAY-06).
 */
export async function payTransaction(
  invoiceNo: string,
  options: Scope & { paymentMethodId?: number } = {},
): Promise<ServiceResult> {
  return prisma.$transaction(async (tx) => {
    const trx = await tx.transaction.findUnique({
      where: { invoiceNo },
      select: {
        id: true,
        userId: true,
        phoneNumberId: true,
        product: { select: { type: true, nominal: true, quotaMb: true, validityDays: true } },
      },
    });
    if (!trx || (options.userId !== undefined && trx.userId !== options.userId)) {
      return { ok: false, message: NOT_FOUND };
    }

    if (options.paymentMethodId !== undefined) {
      const method = await tx.paymentMethod.findUnique({
        where: { id: options.paymentMethodId },
        select: { isActive: true },
      });
      if (!method?.isActive) return { ok: false, message: "Metode pembayaran tidak tersedia" };
    }

    const now = new Date();
    const updated = await tx.transaction.updateMany({
      where: { id: trx.id, status: "PENDING" },
      data: { status: "PAID", paidAt: now, paymentMethodId: options.paymentMethodId },
    });
    if (updated.count === 0) return { ok: false, message: ALREADY_PROCESSED };

    const { product } = trx;
    if (product.type === "PULSA") {
      // Lock the number so concurrent top-ups extend activeUntil one after another.
      const [phone] = await tx.$queryRaw<{ activeUntil: Date }[]>`
        SELECT "activeUntil" FROM "PhoneNumber" WHERE id = ${trx.phoneNumberId} FOR UPDATE`;
      if (!phone) throw new Error(`Nomor ${trx.phoneNumberId} tidak ditemukan`);
      await tx.phoneNumber.update({
        where: { id: trx.phoneNumberId },
        data: {
          balance: { increment: product.nominal ?? 0 },
          activeUntil: extendActiveUntil(now, phone.activeUntil, product.validityDays),
        },
      });
    } else {
      const quotaMb = product.quotaMb ?? 0;
      await tx.activePackage.create({
        data: {
          phoneNumberId: trx.phoneNumberId,
          transactionId: trx.id,
          quotaTotalMb: quotaMb,
          quotaLeftMb: quotaMb,
          activatedAt: now,
          expiredAt: addDays(now, product.validityDays),
        },
      });
    }
    return { ok: true };
  });
}

/** Moves a PENDING transaction to a final status that has no side effects. */
async function closeTransaction(
  invoiceNo: string,
  status: Extract<TransactionStatus, "CANCELLED" | "FAILED">,
  scope: Scope,
): Promise<ServiceResult> {
  const updated = await prisma.transaction.updateMany({
    where: { invoiceNo, status: "PENDING", userId: scope.userId },
    data: { status },
  });
  if (updated.count === 1) return { ok: true };

  const exists = await prisma.transaction.count({ where: { invoiceNo, userId: scope.userId } });
  return { ok: false, message: exists ? ALREADY_PROCESSED : NOT_FOUND };
}

/** FR-PAY-03 / FR-TRX-02: PENDING -> CANCELLED. */
export function cancelTransaction(invoiceNo: string, scope: Scope = {}): Promise<ServiceResult> {
  return closeTransaction(invoiceNo, "CANCELLED", scope);
}

/** FR-PAY-04 / FR-TRX-02: PENDING -> FAILED. */
export function failTransaction(invoiceNo: string, scope: Scope = {}): Promise<ServiceResult> {
  return closeTransaction(invoiceNo, "FAILED", scope);
}
