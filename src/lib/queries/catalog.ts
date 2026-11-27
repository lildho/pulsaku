import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

// Read models for the purchase flow (FR-BUY, FR-PAY, FR-HIS-01). Catalog
// queries only return active products (PRD section 5, rule 10); transaction
// queries are always scoped by the userId from the session.

export const PACKAGES_PER_PAGE = 9;
const BEST_SELLER_COUNT = 2;

/** FR-BUY-01: active PULSA products, smallest nominal first. */
export async function getPulsaProducts() {
  return prisma.product.findMany({
    where: { type: "PULSA", isActive: true },
    orderBy: [{ nominal: "asc" }, { price: "asc" }],
    select: { id: true, name: true, nominal: true, validityDays: true, price: true },
  });
}

export type PulsaProduct = Awaited<ReturnType<typeof getPulsaProducts>>[number];

/** Categories that currently hold active packages, with their counts (catalog tabs). */
export async function getPackageCategories() {
  const categories = await prisma.productCategory.findMany({
    where: { products: { some: { type: "PAKET", isActive: true } } },
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      _count: { select: { products: { where: { type: "PAKET", isActive: true } } } },
    },
  });
  return categories.map((c) => ({ id: c.id, name: c.name, count: c._count.products }));
}

/** FR-BUY-02: active packages filtered by category and name, 9 per page. */
export async function getPackagePage(filter: { categoryId?: number; search?: string; page: number }) {
  const where: Prisma.ProductWhereInput = {
    type: "PAKET",
    isActive: true,
    categoryId: filter.categoryId,
    name: filter.search ? { contains: filter.search, mode: "insensitive" } : undefined,
  };
  const total = await prisma.product.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / PACKAGES_PER_PAGE));
  const page = Math.min(Math.max(1, filter.page), pageCount);
  const products = await prisma.product.findMany({
    where,
    orderBy: [{ validityDays: "asc" }, { price: "asc" }, { id: "asc" }],
    skip: (page - 1) * PACKAGES_PER_PAGE,
    take: PACKAGES_PER_PAGE,
    select: {
      id: true,
      name: true,
      quotaMb: true,
      validityDays: true,
      price: true,
      category: { select: { name: true } },
    },
  });
  return { products, total, page, pageCount };
}

export type PackageProduct = Awaited<ReturnType<typeof getPackagePage>>["products"][number];

/** Ids of the 1-2 active packages with the most PAID sales ("Terlaris"). */
export async function getBestSellerPackageIds(): Promise<number[]> {
  const rows = await prisma.transaction.groupBy({
    by: ["productId"],
    where: { status: "PAID", product: { type: "PAKET", isActive: true } },
    _count: { _all: true },
    orderBy: [{ _count: { productId: "desc" } }, { productId: "asc" }],
    take: BEST_SELLER_COUNT,
  });
  return rows.map((r) => r.productId);
}

/** FR-PM-02: only active methods are offered at checkout. */
export async function getActivePaymentMethods() {
  return prisma.paymentMethod.findMany({
    where: { isActive: true },
    orderBy: { id: "asc" },
    select: { id: true, name: true },
  });
}

/** One of the user's own transactions with everything the checkout and invoice show. */
export async function getCustomerTransaction(userId: number, invoiceNo: string) {
  return prisma.transaction.findFirst({
    where: { invoiceNo, userId },
    select: {
      invoiceNo: true,
      amount: true,
      status: true,
      createdAt: true,
      paidAt: true,
      phoneNumber: { select: { id: true, number: true, balance: true, activeUntil: true } },
      product: {
        select: { type: true, name: true, nominal: true, quotaMb: true, validityDays: true, category: { select: { name: true } } },
      },
      paymentMethod: { select: { name: true } },
      activePackage: { select: { quotaTotalMb: true, expiredAt: true } },
    },
  });
}

export type CustomerTransaction = NonNullable<Awaited<ReturnType<typeof getCustomerTransaction>>>;
