import { describe, expect, it } from "vitest";
import { bucketByJakartaDay, lastDays, parseReportRange, thisMonth, toCsv } from "./report";

// 2026-11-27 10:00 WIB
const now = new Date("2026-11-27T03:00:00Z");

describe("report ranges", () => {
  it("defaults to the last 7 Jakarta days", () => {
    const r = parseReportRange({}, now);
    expect(r).toMatchObject({ fromInput: "2026-11-21", toInput: "2026-11-27", clamped: false });
    expect(r.from.toISOString()).toBe("2026-11-20T17:00:00.000Z");
    expect(r.to.toISOString()).toBe("2026-11-27T17:00:00.000Z");
    expect(lastDays(7, now)).toEqual(r);
  });

  it("uses the Jakarta date just after midnight WIB", () => {
    expect(lastDays(1, new Date("2026-11-26T17:30:00Z")).fromInput).toBe("2026-11-27");
  });

  it("parses, swaps and clamps", () => {
    expect(parseReportRange({ dari: "2026-11-27", sampai: "2026-11-01" }, now)).toMatchObject({ fromInput: "2026-11-01", toInput: "2026-11-27" });
    expect(parseReportRange({ dari: "2026-11-05" }, now)).toMatchObject({ fromInput: "2026-11-05", toInput: "2026-11-05" });
    expect(parseReportRange({ dari: "2020-01-01", sampai: "2026-11-27" }, now)).toMatchObject({ fromInput: "2025-11-27", clamped: true });
  });

  it("this month starts on the 1st", () => {
    expect(thisMonth(now)).toMatchObject({ fromInput: "2026-11-01", toInput: "2026-11-27" });
  });
});

describe("bucketByJakartaDay", () => {
  it("fills empty days with 0 and groups by WIB day", () => {
    const { from, to } = parseReportRange({ dari: "2026-11-25", sampai: "2026-11-27" }, now);
    const rows = [
      { createdAt: new Date("2026-11-25T16:59:00Z"), amount: 1000 }, // 25 Nov 23:59 WIB
      { createdAt: new Date("2026-11-25T17:00:00Z"), amount: 2000 }, // 26 Nov 00:00 WIB
      { createdAt: new Date("2026-11-26T01:00:00Z"), amount: 3000 },
      { createdAt: new Date("2026-11-28T01:00:00Z"), amount: 9999 }, // outside
    ];
    expect(bucketByJakartaDay(rows, from, to)).toEqual([
      { day: "2026-11-25", revenue: 1000, count: 1 },
      { day: "2026-11-26", revenue: 5000, count: 2 },
      { day: "2026-11-27", revenue: 0, count: 0 },
    ]);
  });
});

describe("toCsv", () => {
  it("quotes and neutralises formulas", () => {
    expect(toCsv([["Produk", "Pendapatan"], ['Paket "A", 1 GB', 5000], ["=1+1", 0]])).toBe(
      '﻿Produk,Pendapatan\r\n"Paket ""A"", 1 GB",5000\r\n\'=1+1,0\r\n',
    );
  });
});
