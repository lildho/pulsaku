import { jwtVerify, SignJWT } from "jose";

// Pure token helpers, usable from proxy, server code and tests.
// Cookie handling lives in session.ts.

export const SESSION_COOKIE = "pulsaku_session";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days (FR-AUTH-05)

export type SessionRole = "PELANGGAN" | "ADMIN";
export type SessionPayload = { userId: number; role: SessionRole };

function secretKey(secret = process.env.SESSION_SECRET): Uint8Array {
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET di .env harus diisi minimal 32 karakter");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: SessionPayload,
  secret?: string,
  now = new Date(),
): Promise<string> {
  const issuedAt = Math.floor(now.getTime() / 1000);
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(payload.userId))
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + SESSION_TTL_SECONDS)
    .sign(secretKey(secret));
}

/** Returns the payload, or null for a missing, tampered or expired token. */
export async function verifySessionToken(
  token: string | undefined,
  secret?: string,
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(secret), { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    const role = payload.role;
    if (!Number.isInteger(userId) || (role !== "PELANGGAN" && role !== "ADMIN")) return null;
    return { userId, role };
  } catch {
    return null;
  }
}
