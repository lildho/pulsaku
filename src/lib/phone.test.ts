import { describe, expect, it } from "vitest";
import { formatPhone, isValidPhone, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it("turns +62 and 62 prefixes into 0", () => {
    expect(normalizePhone("+6281234567890")).toBe("081234567890");
    expect(normalizePhone("6281234567890")).toBe("081234567890");
    expect(normalizePhone("081234567890")).toBe("081234567890");
  });

  it("strips spaces, dashes, dots and parentheses", () => {
    expect(normalizePhone(" 0812-3456-7890 ")).toBe("081234567890");
    expect(normalizePhone("+62 (812) 3456.7890")).toBe("081234567890");
  });
});

describe("isValidPhone", () => {
  it("accepts 08 numbers with 10 to 13 digits", () => {
    expect(isValidPhone("0812345678")).toBe(true); // 10
    expect(isValidPhone("081234567890")).toBe(true); // 12
    expect(isValidPhone("0812345678901")).toBe(true); // 13
  });

  it("rejects wrong length, prefix or characters", () => {
    expect(isValidPhone("081234567")).toBe(false); // 9
    expect(isValidPhone("08123456789012")).toBe(false); // 14
    expect(isValidPhone("071234567890")).toBe(false);
    expect(isValidPhone("+6281234567890")).toBe(false); // not normalized
    expect(isValidPhone("08123456789a")).toBe(false);
  });
});

describe("formatPhone", () => {
  it("groups digits for display", () => {
    expect(formatPhone("081234567890")).toBe("0812-3456-7890");
    expect(formatPhone("0812345678")).toBe("0812-3456-78");
  });
});
