import { describe, expect, it } from "vitest";
import { adminTransactionsHref, adminUsersHref, parseAdminTransactionFilter, parseAdminUserFilter, safeReturnPath } from "./admin";

describe("admin transaction filter", () => {
  it("parses status, search and date range", () => {
    const f = parseAdminTransactionFilter({ status: "pending", q: " budi ", dari: "2026-11-01", sampai: "2026-11-27", page: "2" });
    expect(f).toMatchObject({ status: "PENDING", search: "budi", fromInput: "2026-11-01", toInput: "2026-11-27", page: 2 });
    expect(adminTransactionsHref(f)).toBe("/admin/transaksi?q=budi&status=pending&dari=2026-11-01&sampai=2026-11-27&page=2");
    expect(adminTransactionsHref(f, { page: 1, detail: "INV-20261127-0001" })).toBe(
      "/admin/transaksi?q=budi&status=pending&dari=2026-11-01&sampai=2026-11-27&detail=INV-20261127-0001",
    );
  });

  it("ignores invalid values", () => {
    expect(parseAdminTransactionFilter({ status: "done", page: "x" })).toMatchObject({ status: undefined, page: 1 });
  });
});

describe("admin user filter", () => {
  it("round-trips search and detail", () => {
    const f = parseAdminUserFilter({ q: "sari", page: "1" });
    expect(adminUsersHref(f, { detail: 3 })).toBe("/admin/pengguna?q=sari&detail=3");
  });
});

describe("safeReturnPath", () => {
  it("only allows the same admin section", () => {
    expect(safeReturnPath("/admin/transaksi?status=pending", "/admin/transaksi")).toBe("/admin/transaksi?status=pending");
    expect(safeReturnPath("https://evil.test", "/admin/transaksi")).toBe("/admin/transaksi");
    expect(safeReturnPath("//evil.test", "/admin/transaksi")).toBe("/admin/transaksi");
    expect(safeReturnPath("/admin/transaksiX", "/admin/transaksi")).toBe("/admin/transaksi");
    expect(safeReturnPath(null, "/admin/pengguna")).toBe("/admin/pengguna");
  });
});
