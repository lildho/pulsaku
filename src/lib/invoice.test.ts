import { describe, expect, it } from "vitest";
import { formatInvoiceNo, jakartaDateKey, nextInvoiceSeq } from "./invoice";

describe("jakartaDateKey", () => {
  it("uses the Asia/Jakarta calendar day (UTC+7)", () => {
    // 2026-11-26 17:30 UTC is 2026-11-27 00:30 in Jakarta.
    expect(jakartaDateKey(new Date("2026-11-26T17:30:00Z"))).toBe("20261127");
    // 2026-11-26 16:59 UTC is still 2026-11-26 23:59 in Jakarta.
    expect(jakartaDateKey(new Date("2026-11-26T16:59:00Z"))).toBe("20261126");
  });
});

describe("formatInvoiceNo", () => {
  it("pads the sequence to four digits", () => {
    const date = new Date("2026-01-05T03:00:00Z");
    expect(formatInvoiceNo(date, 1)).toBe("INV-20260105-0001");
    expect(formatInvoiceNo(date, 42)).toBe("INV-20260105-0042");
    expect(formatInvoiceNo(date, 9999)).toBe("INV-20260105-9999");
  });

  it("rejects out-of-range sequences", () => {
    const date = new Date();
    expect(() => formatInvoiceNo(date, 0)).toThrow();
    expect(() => formatInvoiceNo(date, 10000)).toThrow();
    expect(() => formatInvoiceNo(date, 1.5)).toThrow();
  });
});

describe("nextInvoiceSeq", () => {
  it("starts at 1 for a day without invoices", () => {
    expect(nextInvoiceSeq(null)).toBe(1);
  });

  it("continues after the highest invoice of the day", () => {
    expect(nextInvoiceSeq("INV-20261127-0009")).toBe(10);
    expect(nextInvoiceSeq("INV-20261127-0123")).toBe(124);
  });
});
