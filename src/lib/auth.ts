import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { readSession } from "@/lib/session";
import type { Role } from "@/generated/prisma/client";

// Data Access Layer: the single place that turns a session cookie into a user.
// Every layout, page, Server Action and Route Handler goes through here, so the
// role and isActive checks happen on the server for each request (PRD section 2).

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

/** Where a signed-in user of this role belongs. */
export function homeFor(role: Role): "/admin" | "/dashboard" {
  return role === "ADMIN" ? "/admin" : "/dashboard";
}

// Route Handler that clears the cookie; Server Components cannot delete cookies.
// Needed whenever the token is valid but the account is not: proxy trusts the
// token, so leaving the cookie would bounce /login <-> /dashboard forever.
const SIGN_OUT = "/keluar";
const SIGN_OUT_INACTIVE = "/keluar?alasan=nonaktif";

/**
 * The signed-in, active user, or null when there is no valid session.
 * Deduplicated per request with React cache; always reads the database, so a
 * deactivated user is rejected on the very next request (FR-USR-02).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  if (!user) redirect(SIGN_OUT);
  if (!user.isActive) redirect(SIGN_OUT_INACTIVE);
  return { id: user.id, name: user.name, email: user.email, role: user.role };
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Pelanggan only. Admins are sent to /admin. */
export async function requireCustomer(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "PELANGGAN") redirect(homeFor(user.role));
  return user;
}

/** Admin only. Pelanggan are sent to /dashboard. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect(homeFor(user.role));
  return user;
}
