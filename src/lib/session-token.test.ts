import { describe, expect, it } from "vitest";
import { SESSION_TTL_SECONDS, signSessionToken, verifySessionToken } from "./session-token";

const SECRET = "test-secret-yang-panjangnya-lebih-dari-32-karakter";

describe("session token", () => {
  it("round-trips userId and role", async () => {
    const token = await signSessionToken({ userId: 7, role: "ADMIN" }, SECRET);
    expect(await verifySessionToken(token, SECRET)).toEqual({ userId: 7, role: "ADMIN" });
  });

  it("rejects a token signed with another secret", async () => {
    const token = await signSessionToken({ userId: 7, role: "PELANGGAN" }, SECRET);
    expect(await verifySessionToken(token, `${SECRET}-lain`)).toBeNull();
  });

  it("rejects a tampered token", async () => {
    const token = await signSessionToken({ userId: 7, role: "PELANGGAN" }, SECRET);
    const [header, , signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "1", role: "ADMIN" })).toString("base64url");
    expect(await verifySessionToken(`${header}.${forged}.${signature}`, SECRET)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const issued = new Date(Date.now() - (SESSION_TTL_SECONDS + 60) * 1000);
    const token = await signSessionToken({ userId: 7, role: "PELANGGAN" }, SECRET, issued);
    expect(await verifySessionToken(token, SECRET)).toBeNull();
  });

  it("returns null for missing or garbage input", async () => {
    expect(await verifySessionToken(undefined, SECRET)).toBeNull();
    expect(await verifySessionToken("bukan.token.jwt", SECRET)).toBeNull();
  });

  it("refuses a short secret", async () => {
    await expect(signSessionToken({ userId: 1, role: "ADMIN" }, "pendek")).rejects.toThrow();
  });
});
