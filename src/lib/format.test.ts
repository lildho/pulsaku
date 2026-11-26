import { describe, expect, it } from "vitest";
import {
  daysUntil,
  formatDate,
  formatDateTime,
  formatMonthYear,
  formatQuota,
  formatTime,
  initials,
  percentLeft,
} from "./format";

// 2026-12-30 16:59 UTC = 2026-12-30 23:59 WIB
const lateEvening = new Date("2026-12-30T16:59:00Z");
// 2026-12-30 17:30 UTC = 2026-12-31 00:30 WIB
const pastMidnight = new Date("2026-12-30T17:30:00Z");

describe("date formatting (WIB)", () => {
  it("formats day, short month and year in Indonesian", () => {
    expect(formatDate(lateEvening)).toBe("30 Des 2026");
    expect(formatDate(pastMidnight)).toBe("31 Des 2026");
  });

  it("formats 24-hour time with a colon", () => {
    expect(formatTime(lateEvening)).toBe("23:59");
    expect(formatTime(pastMidnight)).toBe("00:30");
  });

  it("combines date and time", () => {
    expect(formatDateTime(lateEvening)).toBe("30 Des 2026, 23:59");
  });

  it("formats month and year", () => {
    expect(formatMonthYear(lateEvening)).toBe("Desember 2026");
  });
});

describe("daysUntil", () => {
  const now = new Date("2026-11-27T00:00:00Z");
  it("rounds partial days up", () => {
    expect(daysUntil(new Date("2026-12-27T00:00:00Z"), now)).toBe(30);
    expect(daysUntil(new Date("2026-11-27T05:00:00Z"), now)).toBe(1);
  });
  it("is zero or negative once passed", () => {
    expect(daysUntil(now, now)).toBe(0);
    expect(daysUntil(new Date("2026-11-25T00:00:00Z"), now)).toBe(-2);
  });
});

describe("formatQuota", () => {
  it("shows GB with one decimal and a comma", () => {
    expect(formatQuota(13000)).toBe("12,7 GB");
    expect(formatQuota(20480)).toBe("20 GB");
    expect(formatQuota(1024)).toBe("1 GB");
  });
  it("shows MB below 1 GB", () => {
    expect(formatQuota(512)).toBe("512 MB");
    expect(formatQuota(0)).toBe("0 MB");
  });
});

describe("percentLeft", () => {
  it("rounds and clamps", () => {
    expect(percentLeft(13000, 20480)).toBe(63);
    expect(percentLeft(0, 100)).toBe(0);
    expect(percentLeft(150, 100)).toBe(100);
    expect(percentLeft(5, 0)).toBe(0);
  });
});

describe("initials", () => {
  it("takes up to two initials", () => {
    expect(initials("Budi Santoso")).toBe("BS");
    expect(initials("  sari  ")).toBe("S");
    expect(initials("Andi Budi Citra")).toBe("AB");
  });
});
