import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@/generated/prisma/client";

// In-memory stand-in for the Prisma calls used by the transaction service.
// $transaction runs the callback against the same store, which is enough to
// check the PAID rules and that a second payment changes nothing.

type Trx = {
  id: number;
  invoiceNo: string;
  userId: number;
  phoneNumberId: number;
  productId: number;
  paymentMethodId: number | null;
  amount: number;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  createdAt: Date;
  paidAt: Date | null;
};
type Product = {
  id: number;
  type: "PULSA" | "PAKET";
  nominal: number | null;
  quotaMb: number | null;
  validityDays: number;
  price: number;
  isActive: boolean;
};

const db = vi.hoisted(() => ({
  phones: [] as { id: number; userId: number; balance: number; activeUntil: Date }[],
  products: [] as Product[],
  methods: [] as { id: number; isActive: boolean }[],
  transactions: [] as Trx[],
  packages: [] as Record<string, unknown>[],
  failCreates: 0,
}));

type Where = Record<string, unknown>;
const matches = (row: Record<string, unknown>, where: Where) =>
  Object.entries(where).every(([key, cond]) => {
    if (cond === undefined) return true;
    if (cond && typeof cond === "object" && "startsWith" in cond) {
      return String(row[key]).startsWith(String((cond as { startsWith: string }).startsWith));
    }
    return row[key] === cond;
  });

const client = {
  phoneNumber: {
    findFirst: async ({ where }: { where: Where }) => db.phones.find((p) => matches(p, where)) ?? null,
    update: async ({ where, data }: { where: { id: number }; data: { balance: { increment: number }; activeUntil: Date } }) => {
      const phone = db.phones.find((p) => p.id === where.id)!;
      phone.balance += data.balance.increment;
      phone.activeUntil = data.activeUntil;
      return phone;
    },
  },
  product: {
    findFirst: async ({ where }: { where: Where }) => db.products.find((p) => matches(p, where)) ?? null,
  },
  paymentMethod: {
    findUnique: async ({ where }: { where: { id: number } }) => db.methods.find((m) => m.id === where.id) ?? null,
  },
  transaction: {
    findFirst: async ({ where }: { where: Where }) =>
      db.transactions
        .filter((t) => matches(t, where))
        .sort((a, b) => b.invoiceNo.localeCompare(a.invoiceNo))[0] ?? null,
    findUnique: async ({ where }: { where: { invoiceNo: string } }) => {
      const trx = db.transactions.find((t) => t.invoiceNo === where.invoiceNo);
      if (!trx) return null;
      return { ...trx, product: db.products.find((p) => p.id === trx.productId)! };
    },
    create: async ({ data }: { data: Omit<Trx, "id" | "paymentMethodId" | "paidAt"> }) => {
      if (db.failCreates > 0) {
        db.failCreates--;
        throw new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
          code: "P2002",
          clientVersion: "test",
        });
      }
      const row: Trx = { id: db.transactions.length + 1, paymentMethodId: null, paidAt: null, ...data };
      db.transactions.push(row);
      return row;
    },
    updateMany: async ({ where, data }: { where: Where; data: Partial<Trx> }) => {
      const rows = db.transactions.filter((t) => matches(t, where));
      for (const row of rows) {
        for (const [key, value] of Object.entries(data)) {
          if (value !== undefined) (row as Record<string, unknown>)[key] = value;
        }
      }
      return { count: rows.length };
    },
    count: async ({ where }: { where: Where }) => db.transactions.filter((t) => matches(t, where)).length,
  },
  activePackage: {
    create: async ({ data }: { data: Record<string, unknown> }) => {
      db.packages.push(data);
      return data;
    },
  },
  $queryRaw: async (_strings: TemplateStringsArray, id: number) =>
    db.phones.filter((p) => p.id === id).map((p) => ({ activeUntil: p.activeUntil })),
  $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => fn(client),
};

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ prisma: client }));

const { cancelTransaction, createTransaction, extendActiveUntil, failTransaction, payTransaction } = await import(
  "./transaction"
);

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date("2026-11-27T03:00:00Z"); // 10:00 WIB

const PULSA_10K: Product = { id: 1, type: "PULSA", nominal: 10000, quotaMb: null, validityDays: 7, price: 11000, isActive: true };
const PAKET_20GB: Product = { id: 2, type: "PAKET", nominal: null, quotaMb: 20480, validityDays: 30, price: 85000, isActive: true };
const INACTIVE: Product = { ...PULSA_10K, id: 3, isActive: false };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  db.phones = [
    { id: 10, userId: 1, balance: 45000, activeUntil: new Date(NOW.getTime() + 30 * DAY) },
    { id: 20, userId: 2, balance: 0, activeUntil: new Date(NOW.getTime() + 30 * DAY) },
  ];
  db.products = [PULSA_10K, PAKET_20GB, INACTIVE].map((p) => ({ ...p }));
  db.methods = [
    { id: 1, isActive: true },
    { id: 2, isActive: false },
  ];
  db.transactions = [];
  db.packages = [];
  db.failCreates = 0;
});

async function buy(productId: number, phoneNumberId = 10, userId = 1) {
  const result = await createTransaction({ userId, phoneNumberId, productId });
  if (!result.ok) throw new Error(result.message);
  return result.invoiceNo;
}

describe("extendActiveUntil", () => {
  it("adds days to activeUntil while the card is still active", () => {
    const activeUntil = new Date(NOW.getTime() + 5 * DAY);
    expect(extendActiveUntil(NOW, activeUntil, 7)).toEqual(new Date(NOW.getTime() + 12 * DAY));
  });

  it("counts from now once the card has expired", () => {
    const expired = new Date(NOW.getTime() - 10 * DAY);
    expect(extendActiveUntil(NOW, expired, 7)).toEqual(new Date(NOW.getTime() + 7 * DAY));
  });
});

describe("createTransaction", () => {
  it("creates a PENDING transaction with the current price and a Jakarta-dated invoice", async () => {
    const invoiceNo = await buy(PULSA_10K.id);
    expect(invoiceNo).toBe("INV-20261127-0001");
    expect(db.transactions[0]).toMatchObject({ status: "PENDING", amount: 11000, paymentMethodId: null, userId: 1 });
  });

  it("numbers invoices sequentially within the day", async () => {
    await buy(PULSA_10K.id);
    expect(await buy(PAKET_20GB.id)).toBe("INV-20261127-0002");
  });

  it("keeps the old amount when the price changes later", async () => {
    await buy(PULSA_10K.id);
    db.products[0]!.price = 12000;
    expect(db.transactions[0]!.amount).toBe(11000);
  });

  it("retries when another request took the same invoice number", async () => {
    db.failCreates = 2;
    expect(await buy(PULSA_10K.id)).toBe("INV-20261127-0001");
  });

  it("rejects inactive products and numbers owned by someone else", async () => {
    expect(await createTransaction({ userId: 1, phoneNumberId: 10, productId: INACTIVE.id })).toEqual({
      ok: false,
      message: "Produk tidak tersedia",
    });
    expect(await createTransaction({ userId: 1, phoneNumberId: 20, productId: PULSA_10K.id })).toEqual({
      ok: false,
      message: "Nomor tujuan tidak ditemukan",
    });
    expect(db.transactions).toHaveLength(0);
  });
});

describe("payTransaction", () => {
  it("PULSA: adds the nominal to the balance and extends activeUntil", async () => {
    const invoiceNo = await buy(PULSA_10K.id);
    expect(await payTransaction(invoiceNo, { userId: 1, paymentMethodId: 1 })).toEqual({ ok: true });

    expect(db.phones[0]!.balance).toBe(55000);
    expect(db.phones[0]!.activeUntil).toEqual(new Date(NOW.getTime() + 37 * DAY));
    expect(db.transactions[0]).toMatchObject({ status: "PAID", paidAt: NOW, paymentMethodId: 1 });
    expect(db.packages).toHaveLength(0);
  });

  it("PAKET: creates a full ActivePackage expiring after validityDays", async () => {
    const invoiceNo = await buy(PAKET_20GB.id);
    expect(await payTransaction(invoiceNo, { userId: 1, paymentMethodId: 1 })).toEqual({ ok: true });

    expect(db.packages).toEqual([
      {
        phoneNumberId: 10,
        transactionId: 1,
        quotaTotalMb: 20480,
        quotaLeftMb: 20480,
        activatedAt: NOW,
        expiredAt: new Date(NOW.getTime() + 30 * DAY),
      },
    ]);
    expect(db.phones[0]!.balance).toBe(45000);
  });

  it("is idempotent: paying twice applies the effect once", async () => {
    const invoiceNo = await buy(PULSA_10K.id);
    const results = await Promise.all([
      payTransaction(invoiceNo, { userId: 1, paymentMethodId: 1 }),
      payTransaction(invoiceNo, { userId: 1, paymentMethodId: 1 }),
    ]);

    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results).toContainEqual({ ok: false, message: "Transaksi sudah diproses" });
    expect(db.phones[0]!.balance).toBe(55000);
  });

  it("buying the same package twice gives two separate packages", async () => {
    for (let i = 0; i < 2; i++) await payTransaction(await buy(PAKET_20GB.id), { userId: 1, paymentMethodId: 1 });
    expect(db.packages).toHaveLength(2);
  });

  it("works without a payment method for admin confirmation", async () => {
    const invoiceNo = await buy(PULSA_10K.id);
    expect(await payTransaction(invoiceNo)).toEqual({ ok: true });
    expect(db.transactions[0]).toMatchObject({ status: "PAID", paymentMethodId: null });
  });

  it("rejects inactive payment methods and other users' transactions without side effects", async () => {
    const invoiceNo = await buy(PULSA_10K.id);
    expect(await payTransaction(invoiceNo, { userId: 1, paymentMethodId: 2 })).toEqual({
      ok: false,
      message: "Metode pembayaran tidak tersedia",
    });
    expect(await payTransaction(invoiceNo, { userId: 2, paymentMethodId: 1 })).toEqual({
      ok: false,
      message: "Transaksi tidak ditemukan",
    });
    expect(db.transactions[0]!.status).toBe("PENDING");
    expect(db.phones[0]!.balance).toBe(45000);
  });

  it("cannot pay a cancelled or failed transaction", async () => {
    const cancelled = await buy(PULSA_10K.id);
    const failed = await buy(PULSA_10K.id);
    await cancelTransaction(cancelled, { userId: 1 });
    await failTransaction(failed, { userId: 1 });

    expect(await payTransaction(cancelled, { paymentMethodId: 1 })).toMatchObject({ ok: false, message: "Transaksi sudah diproses" });
    expect(await payTransaction(failed, { paymentMethodId: 1 })).toMatchObject({ ok: false, message: "Transaksi sudah diproses" });
    expect(db.phones[0]!.balance).toBe(45000);
  });
});

describe("cancelTransaction and failTransaction", () => {
  it("move PENDING to a final status without touching the balance", async () => {
    const a = await buy(PULSA_10K.id);
    const b = await buy(PULSA_10K.id);
    expect(await cancelTransaction(a, { userId: 1 })).toEqual({ ok: true });
    expect(await failTransaction(b)).toEqual({ ok: true });

    expect(db.transactions.map((t) => t.status)).toEqual(["CANCELLED", "FAILED"]);
    expect(db.phones[0]!.balance).toBe(45000);
  });

  it("reject final transactions and transactions of other users", async () => {
    const invoiceNo = await buy(PULSA_10K.id);
    await payTransaction(invoiceNo, { paymentMethodId: 1 });

    expect(await cancelTransaction(invoiceNo, { userId: 1 })).toEqual({ ok: false, message: "Transaksi sudah diproses" });
    expect(await failTransaction(invoiceNo)).toEqual({ ok: false, message: "Transaksi sudah diproses" });
    expect(await cancelTransaction(invoiceNo, { userId: 2 })).toEqual({ ok: false, message: "Transaksi tidak ditemukan" });
    expect(db.transactions[0]!.status).toBe("PAID");
  });
});
