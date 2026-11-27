import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { ADMIN_PAGE_SIZE, type AdminTransactionFilter, type AdminUserFilter } from "@/lib/validation/admin";

// Admin read models for transactions and users (FR-TRX, FR-USR). Callers run
// requireAdmin first. Filtering and pagination happen in the database.

const clampPage = (page: number, total: number) => {
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  return { page: Math.min(page, pageCount), pageCount };
};

/** FR-TRX-01: all transactions, newest first. */
export async function getAdminTransactions(filter: AdminTransactionFilter) {
  const where: Prisma.TransactionWhereInput = {
    status: filter.status,
    createdAt: filter.from || filter.to ? { gte: filter.from, lt: filter.to } : undefined,
    OR: filter.search
      ? [
          { invoiceNo: { contains: filter.search, mode: "insensitive" } },
          { user: { name: { contains: filter.search, mode: "insensitive" } } },
        ]
      : undefined,
  };
  const total = await prisma.transaction.count({ where });
  const { page, pageCount } = clampPage(filter.page, total);
  const rows = await prisma.transaction.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * ADMIN_PAGE_SIZE,
    take: ADMIN_PAGE_SIZE,
    select: {
      id: true,
      invoiceNo: true,
      amount: true,
      status: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      phoneNumber: { select: { number: true } },
      product: { select: { name: true, type: true, validityDays: true, category: { select: { name: true } } } },
      paymentMethod: { select: { name: true } },
    },
  });
  return { rows, total, page, pageCount };
}

export type AdminTransactionRow = Awaited<ReturnType<typeof getAdminTransactions>>["rows"][number];

/** FR-TRX-03: everything the detail drawer shows. */
export async function getAdminTransactionDetail(invoiceNo: string) {
  return prisma.transaction.findUnique({
    where: { invoiceNo },
    select: {
      invoiceNo: true,
      amount: true,
      status: true,
      createdAt: true,
      paidAt: true,
      user: { select: { id: true, name: true, email: true } },
      phoneNumber: { select: { number: true, balance: true, activeUntil: true } },
      product: {
        select: { name: true, type: true, nominal: true, quotaMb: true, validityDays: true, price: true, category: { select: { name: true } } },
      },
      paymentMethod: { select: { name: true } },
      activePackage: { select: { quotaTotalMb: true, quotaLeftMb: true, expiredAt: true } },
    },
  });
}

export type AdminTransactionDetail = NonNullable<Awaited<ReturnType<typeof getAdminTransactionDetail>>>;

/** FR-USR-01: customers only, searchable by name or email. */
export async function getCustomers(filter: AdminUserFilter) {
  const where: Prisma.UserWhereInput = {
    role: "PELANGGAN",
    OR: filter.search
      ? [
          { name: { contains: filter.search, mode: "insensitive" } },
          { email: { contains: filter.search, mode: "insensitive" } },
        ]
      : undefined,
  };
  const total = await prisma.user.count({ where });
  const { page, pageCount } = clampPage(filter.page, total);
  const rows = await prisma.user.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * ADMIN_PAGE_SIZE,
    take: ADMIN_PAGE_SIZE,
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      createdAt: true,
      _count: { select: { phoneNumbers: true, transactions: true } },
    },
  });
  return { rows, total, page, pageCount };
}

export type CustomerRow = Awaited<ReturnType<typeof getCustomers>>["rows"][number];

/** FR-USR-03: the customer's numbers and latest transactions. */
export async function getCustomerDetail(userId: number) {
  return prisma.user.findFirst({
    where: { id: userId, role: "PELANGGAN" },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      createdAt: true,
      phoneNumbers: { orderBy: { id: "asc" }, select: { id: true, number: true, balance: true, activeUntil: true } },
      transactions: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 5,
        select: { invoiceNo: true, amount: true, status: true, createdAt: true, product: { select: { name: true } } },
      },
      _count: { select: { transactions: true } },
    },
  });
}

export type CustomerDetail = NonNullable<Awaited<ReturnType<typeof getCustomerDetail>>>;
