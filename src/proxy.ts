import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

// Optimistic redirects based on the signed session token only (no database).
// The authoritative checks (user exists, isActive, role) run on the server in
// src/lib/auth.ts for every layout, page, Server Action and Route Handler.

const CUSTOMER_PREFIXES = [
  "/dashboard",
  "/beli-pulsa",
  "/paket-data",
  "/checkout",
  "/transaksi",
  "/riwayat",
  "/profil",
];
const AUTH_PAGES = ["/login", "/register"];

const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));

  const isAdminArea = matches(pathname, "/admin");
  const isCustomerArea = CUSTOMER_PREFIXES.some((p) => matches(pathname, p));
  const isAuthPage = AUTH_PAGES.some((p) => matches(pathname, p));

  if (!session) {
    return isAdminArea || isCustomerArea ? redirectTo("/login") : NextResponse.next();
  }

  const home = session.role === "ADMIN" ? "/admin" : "/dashboard";
  if (isAuthPage || pathname === "/") return redirectTo(home);
  if (isAdminArea && session.role !== "ADMIN") return redirectTo(home);
  if (isCustomerArea && session.role !== "PELANGGAN") return redirectTo(home);
  return NextResponse.next();
}

export const config = {
  // Skip Next internals and static files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|woff2?)$).*)"],
};
