import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { bucketByJakartaDay, lastDays, type ReportRange } from "@/lib/report";

// Admin dashboard and sales report read models (FR-ADM-DASH, FR-REP).
// Revenue is always the sum of `amount` of PAID transactions.

const NEW_USER_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const paidIn = (range: Pick<ReportRange, "from" | "to">): Prisma.TransactionWhereInput => ({
  status: "PAID",
  createdAt: { gte: range.from, lt: range.to },
});

async function dailyRevenue(range: Pick<ReportRange, "from" | "to">) {
  const rows = await prisma.transaction.findMany({ where: paidIn(range), select: { createdAt: true, amount: true } });
  return bucketByJakartaDay(rows, range.from, range.to);
}

/** PAID count and revenue per product, best seller first. */
async function salesByProduct(where: Prisma.TransactionWhereInput, take?: number) {
  const groups = await prisma.transaction.groupBy({
    by: ["productId"],
    where,
    _count: { _all: true },
    _sum: { amount: true },
    orderBy: [{ _count: { productId: "desc" } }, { _sum: { amount: "desc" } }, { productId: "asc" }],
    take,
  });
  const products = await prisma.product.findMany({
    where: { id: { in: groups.map((g) => g.productId) } },
    select: { id: true, name: true, type: true, price: true, category: { select: { name: true } } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  return groups.map((g) => {
    const p = byId.get(g.productId)!;
    return {
      productId: p.id,
      name: p.name,
      type: p.type,
      category: p.category.name,
      price: p.price,
      sold: g._count._all,
      revenue: g._sum.amount ?? 0,
    };
  });
}

export type ProductSales = Awaited<ReturnType<typeof salesByProduct>>[number];

/** FR-ADM-DASH-01..04. */
export async function getAdminDashboard(now = new Date()) {
  const week = lastDays(7, now);
  const [totalTransactions, revenue, newCustomers, pending, daily, topProducts, latest] = await Promise.all([
    prisma.transaction.count(),
    prisma.transaction.aggregate({ where: { status: "PAID" }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.user.count({ where: { role: "PELANGGAN", createdAt: { gte: new Date(now.getTime() - NEW_USER_DAYS * DAY_MS) } } }),
    prisma.transaction.count({ where: { status: "PENDING" } }),
    dailyRevenue(week),
    salesByProduct({ status: "PAID" }, 5),
    prisma.transaction.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
      select: {
        invoiceNo: true,
        amount: true,
        status: true,
        createdAt: true,
        user: { select: { name: true } },
        phoneNumber: { select: { number: true } },
        product: { select: { name: true } },
        paymentMethod: { select: { name: true } },
      },
    }),
  ]);
  return {
    kpi: {
      totalTransactions,
      revenue: revenue._sum.amount ?? 0,
      paidCount: revenue._count._all,
      newCustomers,
      pending,
    },
    week,
    daily,
    topProducts,
    latest,
  };
}

/** FR-REP-01 for one date range. */
export async function getSalesReport(range: ReportRange) {
  const [totals, daily, products] = await Promise.all([
    prisma.transaction.aggregate({ where: paidIn(range), _sum: { amount: true }, _count: { _all: true } }),
    dailyRevenue(range),
    salesByProduct(paidIn(range)),
  ]);
  const revenue = totals._sum.amount ?? 0;
  const count = totals._count._all;
  return {
    revenue,
    count,
    average: count ? Math.round(revenue / count) : 0,
    daily,
    products: products.sort((a, b) => b.revenue - a.revenue || b.sold - a.sold),
  };
}

/** FR-REP-02: the product table only, for the CSV export. */
export function getProductSales(range: ReportRange) {
  return salesByProduct(paidIn(range)).then((rows) => rows.sort((a, b) => b.revenue - a.revenue || b.sold - a.sold));
}
