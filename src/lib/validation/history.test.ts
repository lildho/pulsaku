import { describe, expect, it } from "vitest";
import { hasActiveFilter, historyHref, parseHistoryFilter } from "./history";

describe("parseHistoryFilter", () => {
  it("reads all filters from the query string", () => {
    const f = parseHistoryFilter({ status: "paid", jenis: "paket", dari: "2026-11-01", sampai: "2026-11-27", q: " inv-2026 ", page: "2" });
    expect(f).toMatchObject({
      status: "PAID",
      type: "PAKET",
      from: new Date("2026-10-31T17:00:00Z"),
      to: new Date("2026-11-27T17:00:00Z"), // end of 27 Nov WIB, exclusive
      invoice: "INV-2026",
      page: 2,
    });
  });

  it("ignores invalid values", () => {
    const f = parseHistoryFilter({ status: "LUNAS", jenis: "voucher", dari: "2026-13-01", page: "-3", q: ["a", "b"] });
    expect(f).toEqual({ page: 1, status: undefined, type: undefined, from: undefined, to: undefined, fromInput: undefined, toInput: undefined, invoice: undefined });
    expect(hasActiveFilter(f)).toBe(false);
  });

  it("swaps a reversed date range", () => {
    const f = parseHistoryFilter({ dari: "2026-11-27", sampai: "2026-11-01" });
    expect(f.fromInput).toBe("2026-11-01");
    expect(f.toInput).toBe("2026-11-27");
    expect(f.from! < f.to!).toBe(true);
  });
});

describe("historyHref", () => {
  it("round-trips filters and drops page 1", () => {
    const f = parseHistoryFilter({ status: "pending", jenis: "pulsa", dari: "2026-11-01", q: "INV" });
    expect(historyHref(f)).toBe("/riwayat?q=INV&status=pending&jenis=pulsa&dari=2026-11-01");
    expect(historyHref(f, 3)).toBe("/riwayat?q=INV&status=pending&jenis=pulsa&dari=2026-11-01&page=3");
    expect(historyHref(parseHistoryFilter({}))).toBe("/riwayat");
  });
});
