import { describe, expect, it } from "vitest";
import { formatRupiah } from "./money";

describe("formatRupiah", () => {
  it("formats with Rp prefix and dot thousands separator", () => {
    expect(formatRupiah(50000)).toBe("Rp 50.000");
    expect(formatRupiah(101000)).toBe("Rp 101.000");
    expect(formatRupiah(1500000)).toBe("Rp 1.500.000");
  });

  it("formats small and zero amounts", () => {
    expect(formatRupiah(0)).toBe("Rp 0");
    expect(formatRupiah(500)).toBe("Rp 500");
  });

  it("puts the minus sign before Rp", () => {
    expect(formatRupiah(-5000)).toBe("-Rp 5.000");
  });

  it("rejects non-integer amounts", () => {
    expect(() => formatRupiah(1000.5)).toThrow();
  });
});
