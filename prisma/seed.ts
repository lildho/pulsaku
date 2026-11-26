// Seed data per PRD section 7. Safe to run repeatedly:
// - master data (users, numbers, categories, products, payment methods) is
//   created only when missing, keyed by its natural unique field;
// - demo transactions for Budi are created only when Budi has none.
// Use `npm run db:reset` to start from an empty database.

import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  ProductType,
  Role,
  TransactionStatus,
  type Prisma,
} from "../src/generated/prisma/client";
import { formatInvoiceNo, invoicePrefix } from "../src/lib/invoice";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL belum diisi di .env");

const prisma = new PrismaClient({ adapter: new PrismaPg(connectionString) });

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const GB = 1024; // MB

const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY_MS);

const USERS = [
  { name: "Admin PulsaKu", email: "admin@pulsaku.test", password: "Admin123!", role: Role.ADMIN, number: null },
  {
    name: "Budi Santoso",
    email: "budi@pulsaku.test",
    password: "Budi123!",
    role: Role.PELANGGAN,
    number: { number: "081234567890", balance: 45000 },
  },
  {
    name: "Sari Wulandari",
    email: "sari@pulsaku.test",
    password: "Sari123!",
    role: Role.PELANGGAN,
    number: { number: "082111222333", balance: 0 },
  },
] as const;

const CATEGORIES = ["Pulsa", "Harian", "Mingguan", "Bulanan"] as const;

// [nominal, price, extra active days]
const PULSA: [number, number, number][] = [
  [5000, 6000, 3],
  [10000, 11000, 7],
  [20000, 21000, 15],
  [25000, 26000, 20],
  [50000, 51000, 30],
  [100000, 101000, 60],
];

// [category, name, quota GB, validity days, price]
const PAKET: [(typeof CATEGORIES)[number], string, number, number, number][] = [
  ["Harian", "Internet Harian 1 GB", 1, 1, 5000],
  ["Harian", "Internet Harian 3 GB", 3, 1, 9000],
  ["Mingguan", "Internet Mingguan 5 GB", 5, 7, 25000],
  ["Mingguan", "Internet Mingguan 10 GB", 10, 7, 40000],
  ["Bulanan", "Internet Bulanan 10 GB", 10, 30, 55000],
  ["Bulanan", "Internet Bulanan 20 GB", 20, 30, 85000],
  ["Bulanan", "Internet Bulanan 50 GB", 50, 30, 150000],
];

const PAYMENT_METHODS = ["Transfer Virtual Account", "E-Wallet", "QRIS"] as const;

const formatThousands = (n: number) => new Intl.NumberFormat("id-ID").format(n);

async function seedUsers(now: Date) {
  for (const u of USERS) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        passwordHash: await bcrypt.hash(u.password, 10),
        role: u.role,
      },
    });
    if (u.number) {
      await prisma.phoneNumber.upsert({
        where: { number: u.number.number },
        update: {},
        create: {
          userId: user.id,
          number: u.number.number,
          balance: u.number.balance,
          activeUntil: addDays(now, 30),
        },
      });
    }
  }
}

async function seedCatalog() {
  const categoryIds = new Map<string, number>();
  for (const name of CATEGORIES) {
    const category = await prisma.productCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categoryIds.set(name, category.id);
  }

  const products: Prisma.ProductCreateManyInput[] = [
    ...PULSA.map(([nominal, price, validityDays]) => ({
      categoryId: categoryIds.get("Pulsa")!,
      type: ProductType.PULSA,
      name: `Pulsa ${formatThousands(nominal)}`,
      nominal,
      validityDays,
      price,
    })),
    ...PAKET.map(([category, name, quotaGb, validityDays, price]) => ({
      categoryId: categoryIds.get(category)!,
      type: ProductType.PAKET,
      name,
      quotaMb: quotaGb * GB,
      validityDays,
      price,
    })),
  ];

  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { type: product.type, name: product.name },
    });
    if (!existing) await prisma.product.create({ data: product });
  }

  for (const name of PAYMENT_METHODS) {
    await prisma.paymentMethod.upsert({ where: { name }, update: {}, create: { name } });
  }
}

type DemoTx = {
  daysAgo: number;
  hour: number; // hours after the start of that "days ago" window
  product: string;
  status: TransactionStatus;
  method: (typeof PAYMENT_METHODS)[number] | null;
  quotaLeftMb?: number; // for PAKET purchases that are PAID
};

// Ten transactions in the last 14 days: 7 PAID, 1 PENDING, 1 FAILED, 1 CANCELLED.
const DEMO_TRANSACTIONS: DemoTx[] = [
  { daysAgo: 13, hour: 2, product: "Pulsa 50.000", status: TransactionStatus.PAID, method: "Transfer Virtual Account" },
  { daysAgo: 11, hour: 5, product: "Internet Mingguan 5 GB", status: TransactionStatus.PAID, method: "E-Wallet", quotaLeftMb: 0 },
  { daysAgo: 10, hour: 3, product: "Pulsa 20.000", status: TransactionStatus.FAILED, method: null },
  { daysAgo: 9, hour: 6, product: "Internet Harian 1 GB", status: TransactionStatus.PAID, method: "QRIS", quotaLeftMb: 210 },
  // The one active package required by PRD: 20 GB with 13000 MB left.
  { daysAgo: 8, hour: 1, product: "Internet Bulanan 20 GB", status: TransactionStatus.PAID, method: "Transfer Virtual Account", quotaLeftMb: 13000 },
  { daysAgo: 6, hour: 4, product: "Internet Mingguan 10 GB", status: TransactionStatus.CANCELLED, method: null },
  { daysAgo: 5, hour: 7, product: "Pulsa 10.000", status: TransactionStatus.PAID, method: "E-Wallet" },
  { daysAgo: 3, hour: 2, product: "Pulsa 25.000", status: TransactionStatus.PAID, method: "QRIS" },
  { daysAgo: 2, hour: 5, product: "Internet Harian 3 GB", status: TransactionStatus.PAID, method: "E-Wallet", quotaLeftMb: 1024 },
  { daysAgo: 0, hour: 0, product: "Pulsa 100.000", status: TransactionStatus.PENDING, method: null },
];

async function seedDemoTransactions(now: Date) {
  const budi = await prisma.user.findUniqueOrThrow({
    where: { email: "budi@pulsaku.test" },
    include: { phoneNumbers: true },
  });
  if ((await prisma.transaction.count({ where: { userId: budi.id } })) > 0) {
    console.log("Transaksi demo Budi sudah ada, dilewati.");
    return;
  }
  const phone = budi.phoneNumbers.find((p) => p.number === "081234567890")!;
  const methods = new Map(
    (await prisma.paymentMethod.findMany()).map((m) => [m.name, m.id] as const),
  );

  await prisma.$transaction(async (tx) => {
    for (const demo of DEMO_TRANSACTIONS) {
      const product = await tx.product.findFirstOrThrow({ where: { name: demo.product } });
      // daysAgo 0 means "a couple of hours ago" so it never lands in the future.
      const createdAt =
        demo.daysAgo === 0
          ? new Date(now.getTime() - 2 * 60 * MINUTE_MS)
          : new Date(now.getTime() - demo.daysAgo * DAY_MS + demo.hour * 60 * MINUTE_MS - 12 * 60 * MINUTE_MS);
      const paid = demo.status === TransactionStatus.PAID;
      const paidAt = paid ? new Date(createdAt.getTime() + 2 * MINUTE_MS) : null;

      const sameDay = await tx.transaction.count({
        where: { invoiceNo: { startsWith: invoicePrefix(createdAt) } },
      });

      const created = await tx.transaction.create({
        data: {
          invoiceNo: formatInvoiceNo(createdAt, sameDay + 1),
          userId: budi.id,
          phoneNumberId: phone.id,
          productId: product.id,
          paymentMethodId: demo.method ? methods.get(demo.method)! : null,
          amount: product.price,
          status: demo.status,
          createdAt,
          paidAt,
        },
      });

      // PAID packages get their ActivePackage, as the PAID rule would create.
      // Only the 20 GB one is still within its validity period.
      if (paid && product.type === ProductType.PAKET && paidAt) {
        await tx.activePackage.create({
          data: {
            phoneNumberId: phone.id,
            transactionId: created.id,
            quotaTotalMb: product.quotaMb!,
            quotaLeftMb: demo.quotaLeftMb ?? product.quotaMb!,
            activatedAt: paidAt,
            expiredAt: addDays(paidAt, product.validityDays),
          },
        });
      }
    }
  });
  console.log(`Dibuat ${DEMO_TRANSACTIONS.length} transaksi demo untuk Budi.`);
}

async function main() {
  const now = new Date();
  await seedUsers(now);
  await seedCatalog();
  await seedDemoTransactions(now);

  const counts = {
    users: await prisma.user.count(),
    phoneNumbers: await prisma.phoneNumber.count(),
    categories: await prisma.productCategory.count(),
    products: await prisma.product.count(),
    paymentMethods: await prisma.paymentMethod.count(),
    transactions: await prisma.transaction.count(),
    activePackages: await prisma.activePackage.count(),
  };
  console.log("Seed selesai:", counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
