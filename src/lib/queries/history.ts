import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { HISTORY_PAGE_SIZE, type HistoryFilter } from "@/lib/validation/history";

/**
 * FR-HIS-02: one page of the user's own transactions, newest first, filtered
 * and paginated in the database. The page is clamped to the last page.
 */
export async function getTransactionHistory(userId: number, filter: HistoryFilter) {
  const where: Prisma.TransactionWhereInput = {
    userId,
    status: filter.status,
    product: filter.type ? { type: filter.type } : undefined,
    createdAt: filter.from || filter.to ? { gte: filter.from, lt: filter.to } : undefined,
    invoiceNo: filter.invoice ? { contains: filter.invoice, mode: "insensitive" } : undefined,
  };

  const [total, ownedTotal] = await Promise.all([
    prisma.transaction.count({ where }),
    prisma.transaction.count({ where: { userId } }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / HISTORY_PAGE_SIZE));
  const page = Math.min(filter.page, pageCount);

  const rows = await prisma.transaction.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * HISTORY_PAGE_SIZE,
    take: HISTORY_PAGE_SIZE,
    select: {
      id: true,
      invoiceNo: true,
      amount: true,
      status: true,
      createdAt: true,
      phoneNumber: { select: { number: true } },
      product: { select: { name: true, type: true, validityDays: true, category: { select: { name: true } } } },
    },
  });

  return { rows, total, ownedTotal, page, pageCount };
}

export type HistoryRow = Awaited<ReturnType<typeof getTransactionHistory>>["rows"][number];
