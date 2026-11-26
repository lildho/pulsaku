import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ prisma: {} }));

const { pickNumber } = await import("./customer");

describe("pickNumber", () => {
  const numbers = [{ id: 3 }, { id: 8 }];

  it("returns the requested number when owned", () => {
    expect(pickNumber(numbers, "8")).toEqual({ id: 8 });
  });

  it("falls back to the first number for missing, malformed or foreign ids", () => {
    expect(pickNumber(numbers, undefined)).toEqual({ id: 3 });
    expect(pickNumber(numbers, "abc")).toEqual({ id: 3 });
    expect(pickNumber(numbers, "999")).toEqual({ id: 3 });
    expect(pickNumber(numbers, ["8"])).toEqual({ id: 3 });
  });

  it("returns undefined when the user has no numbers", () => {
    expect(pickNumber([], "1")).toBeUndefined();
  });
});
