import "server-only";
import { prisma } from "@/lib/db";

// Read models for customer pages. Every query is scoped by the userId from the
// session (passed in by the page after requireCustomer), never by client input.

export async function getCustomerNumbers(userId: number) {
  return prisma.phoneNumber.findMany({
    where: { userId },
    orderBy: { id: "asc" },
    select: { id: true, number: true, balance: true, activeUntil: true, createdAt: true },
  });
}

export type CustomerNumber = Awaited<ReturnType<typeof getCustomerNumbers>>[number];

/**
 * Picks the selected number from `?nomor=<id>` (FR-DASH-01). Falls back to the
 * first number when the id is missing, malformed, or not owned by the user.
 */
export function pickNumber<T extends { id: number }>(numbers: T[], requested: unknown): T | undefined {
  const id = typeof requested === "string" ? Number(requested) : NaN;
  return numbers.find((n) => n.id === id) ?? numbers[0];
}

/** Active packages (expiredAt in the future) for one of the user's numbers. */
export async function getActivePackages(userId: number, phoneNumberId: number, now = new Date()) {
  return prisma.activePackage.findMany({
    where: { phoneNumberId, expiredAt: { gt: now }, phoneNumber: { userId } },
    orderBy: { expiredAt: "asc" },
    select: {
      id: true,
      quotaTotalMb: true,
      quotaLeftMb: true,
      expiredAt: true,
      transaction: { select: { product: { select: { name: true } } } },
    },
  });
}

/** Latest transactions across all of the user's numbers (FR-DASH-04). */
export async function getRecentTransactions(userId: number, take = 3) {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      invoiceNo: true,
      amount: true,
      status: true,
      createdAt: true,
      product: { select: { name: true, type: true } },
      phoneNumber: { select: { number: true } },
      paymentMethod: { select: { name: true } },
    },
  });
}

export async function getProfileNumbers(userId: number) {
  return prisma.phoneNumber.findMany({
    where: { userId },
    orderBy: { id: "asc" },
    select: {
      id: true,
      number: true,
      balance: true,
      activeUntil: true,
      _count: { select: { transactions: true } },
    },
  });
}

export async function getProfileUser(userId: number) {
  return prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}
