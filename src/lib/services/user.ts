import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { Prisma, type Role } from "@/generated/prisma/client";
import type { LoginInput, RegisterInput } from "@/lib/validation/auth";
import type { ChangePasswordInput } from "@/lib/validation/profile";

const BCRYPT_COST = 10;
const NEW_NUMBER_ACTIVE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

// A real hash so failed lookups take about as long as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", BCRYPT_COST);

export type RegisterResult =
  | { ok: true; userId: number }
  | { ok: false; field: "email" | "phone"; message: string };

/**
 * FR-AUTH-01: creates a PELANGGAN user and their first PhoneNumber
 * (balance 0, active for 30 days) in one database transaction.
 */
export async function registerUser(input: RegisterInput): Promise<RegisterResult> {
  const emailTaken = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (emailTaken) return { ok: false, field: "email", message: "Email sudah terdaftar" };

  const phoneTaken = await prisma.phoneNumber.findUnique({
    where: { number: input.phone },
    select: { id: true },
  });
  if (phoneTaken) return { ok: false, field: "phone", message: "Nomor HP sudah dipakai pengguna lain" };

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { name: input.name, email: input.email, passwordHash, role: "PELANGGAN" },
      });
      await tx.phoneNumber.create({
        data: {
          userId: created.id,
          number: input.phone,
          balance: 0,
          activeUntil: new Date(Date.now() + NEW_NUMBER_ACTIVE_DAYS * DAY_MS),
        },
      });
      return created;
    });
    return { ok: true, userId: user.id };
  } catch (error) {
    // A concurrent registration won the race on a unique column.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = JSON.stringify(error.meta ?? {});
      return target.includes("number")
        ? { ok: false, field: "phone", message: "Nomor HP sudah dipakai pengguna lain" }
        : { ok: false, field: "email", message: "Email sudah terdaftar" };
    }
    throw error;
  }
}

export type AuthenticateResult =
  | { ok: true; userId: number; role: Role }
  | { ok: false; reason: "invalid" | "inactive" };

/**
 * FR-AUTH-02: checks email and password. The inactive reason is only revealed
 * after the password matches, so account status cannot be probed.
 */
export async function authenticate(input: LoginInput): Promise<AuthenticateResult> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, role: true, isActive: true, passwordHash: true },
  });
  const passwordOk = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !passwordOk) return { ok: false, reason: "invalid" };
  if (!user.isActive) return { ok: false, reason: "inactive" };
  return { ok: true, userId: user.id, role: user.role };
}

/** FR-AUTH-04: users may change their own name. Email cannot be changed. */
export async function updateName(userId: number, name: string): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { name } });
}

export type ChangePasswordResult = { ok: true } | { ok: false; field: "currentPassword"; message: string };

/** FR-AUTH-04: changing the password requires the current one. */
export async function changePassword(userId: number, input: ChangePasswordInput): Promise<ChangePasswordResult> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { passwordHash: true } });
  if (!(await bcrypt.compare(input.currentPassword, user.passwordHash))) {
    return { ok: false, field: "currentPassword", message: "Password lama salah" };
  }
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(input.newPassword, BCRYPT_COST) },
  });
  return { ok: true };
}

export type SetActiveResult = { ok: true } | { ok: false; message: string };

/**
 * FR-USR-02: admin toggles a customer account. An admin can never deactivate
 * their own account, and only PELANGGAN accounts are managed here. A
 * deactivated user's session is rejected on the next request by the DAL.
 */
export async function setCustomerActive(adminId: number, userId: number, isActive: boolean): Promise<SetActiveResult> {
  if (adminId === userId) return { ok: false, message: "Anda tidak dapat menonaktifkan akun sendiri" };
  const updated = await prisma.user.updateMany({ where: { id: userId, role: "PELANGGAN" }, data: { isActive } });
  return updated.count === 1 ? { ok: true } : { ok: false, message: "Pengguna tidak ditemukan" };
}
