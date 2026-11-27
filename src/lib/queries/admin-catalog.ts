import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma, ProductType } from "@/generated/prisma/client";

// Admin read models for products, categories and payment methods. Callers
// run requireAdmin first. Lists include inactive rows.

export const ADMIN_PRODUCTS_PER_PAGE = 10;

export async function getAdminProducts(filter: { type?: ProductType; search?: string; page: number }) {
  const searchWhere: Prisma.ProductWhereInput = filter.search
    ? { name: { contains: filter.search, mode: "insensitive" } }
    : {};
  const where: Prisma.ProductWhereInput = { ...searchWhere, type: filter.type };

  const [total, byType] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.groupBy({ by: ["type"], where: searchWhere, _count: { _all: true } }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PRODUCTS_PER_PAGE));
  const page = Math.min(filter.page, pageCount);
  const products = await prisma.product.findMany({
    where,
    orderBy: [{ type: "desc" }, { categoryId: "asc" }, { price: "asc" }, { id: "asc" }],
    skip: (page - 1) * ADMIN_PRODUCTS_PER_PAGE,
    take: ADMIN_PRODUCTS_PER_PAGE,
    select: {
      id: true,
      type: true,
      name: true,
      nominal: true,
      quotaMb: true,
      validityDays: true,
      price: true,
      isActive: true,
      category: { select: { name: true } },
      _count: { select: { transactions: true } },
    },
  });

  const count = (type: ProductType) => byType.find((g) => g.type === type)?._count._all ?? 0;
  const counts = { all: count("PULSA") + count("PAKET"), pulsa: count("PULSA"), paket: count("PAKET") };
  return { products, total, page, pageCount, counts };
}

export type AdminProductRow = Awaited<ReturnType<typeof getAdminProducts>>["products"][number];

export async function getProductForEdit(id: number) {
  return prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      type: true,
      categoryId: true,
      name: true,
      nominal: true,
      quotaMb: true,
      validityDays: true,
      price: true,
      isActive: true,
    },
  });
}

export async function getCategories() {
  const rows = await prisma.productCategory.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true, _count: { select: { products: true } } },
  });
  return rows.map((c) => ({ id: c.id, name: c.name, productCount: c._count.products }));
}

export type CategoryRow = Awaited<ReturnType<typeof getCategories>>[number];

export async function getAdminPaymentMethods() {
  const rows = await prisma.paymentMethod.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true, isActive: true, _count: { select: { transactions: true } } },
  });
  return rows.map((m) => ({ id: m.id, name: m.name, isActive: m.isActive, transactionCount: m._count.transactions }));
}

export type AdminPaymentMethod = Awaited<ReturnType<typeof getAdminPaymentMethods>>[number];
