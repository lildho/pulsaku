import "server-only";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";

const NEW_NUMBER_ACTIVE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export type NumberResult = { ok: true } | { ok: false; message: string };

const TAKEN = "Nomor HP sudah dipakai pengguna lain";

/** FR-NUM-01: number must be globally unique; starts with balance 0, active 30 days. */
export async function addPhoneNumber(userId: number, number: string): Promise<NumberResult> {
  const existing = await prisma.phoneNumber.findUnique({ where: { number }, select: { userId: true } });
  if (existing) {
    return { ok: false, message: existing.userId === userId ? "Nomor ini sudah ada di daftar Anda" : TAKEN };
  }
  try {
    await prisma.phoneNumber.create({
      data: {
        userId,
        number,
        balance: 0,
        activeUntil: new Date(Date.now() + NEW_NUMBER_ACTIVE_DAYS * DAY_MS),
      },
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: TAKEN };
    }
    throw error;
  }
}

/**
 * FR-NUM-02: only the owner may delete; rejected when the number has any
 * transaction or is the user's only number. Checked inside one database
 * transaction so two concurrent deletes cannot remove the last number.
 */
export async function deletePhoneNumber(userId: number, phoneNumberId: number): Promise<NumberResult> {
  return prisma.$transaction(async (tx) => {
    // Lock this user's number rows so concurrent deletes are serialized.
    await tx.$queryRaw`SELECT id FROM "PhoneNumber" WHERE "userId" = ${userId} FOR UPDATE`;

    const number = await tx.phoneNumber.findFirst({
      where: { id: phoneNumberId, userId },
      select: { id: true, _count: { select: { transactions: true } } },
    });
    if (!number) return { ok: false, message: "Nomor tidak ditemukan" };

    if (number._count.transactions > 0) {
      return { ok: false, message: "Nomor memiliki riwayat transaksi dan tidak dapat dihapus" };
    }
    const owned = await tx.phoneNumber.count({ where: { userId } });
    if (owned <= 1) {
      return { ok: false, message: "Nomor ini adalah satu-satunya nomor Anda dan tidak dapat dihapus" };
    }

    // ActivePackage rows always belong to a transaction, so a number without
    // transactions has none; nothing else references PhoneNumber.
    await tx.phoneNumber.delete({ where: { id: number.id } });
    return { ok: true };
  });
}
