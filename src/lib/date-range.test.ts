import { describe, expect, it } from "vitest";
import { nextJakartaDay, parseJakartaDay, toJakartaDayInput } from "./date-range";

describe("parseJakartaDay", () => {
  it("returns 00:00 WIB of the day as UTC", () => {
    expect(parseJakartaDay("2026-11-27")).toEqual(new Date("2026-11-26T17:00:00Z"));
  });

  it("rejects malformed and impossible dates", () => {
    expect(parseJakartaDay("2026-02-30")).toBeNull();
    expect(parseJakartaDay("27-11-2026")).toBeNull();
    expect(parseJakartaDay("")).toBeNull();
    expect(parseJakartaDay(undefined)).toBeNull();
    expect(parseJakartaDay(["2026-11-27"])).toBeNull();
  });
});

describe("nextJakartaDay / toJakartaDayInput", () => {
  it("moves to the next WIB midnight", () => {
    expect(nextJakartaDay(parseJakartaDay("2026-12-31")!)).toEqual(parseJakartaDay("2027-01-01"));
  });

  it("formats the Jakarta calendar day", () => {
    // 23:30 WIB on 26 Nov is 16:30 UTC; 00:30 WIB on 27 Nov is 17:30 UTC.
    expect(toJakartaDayInput(new Date("2026-11-26T16:30:00Z"))).toBe("2026-11-26");
    expect(toJakartaDayInput(new Date("2026-11-26T17:30:00Z"))).toBe("2026-11-27");
  });
});
