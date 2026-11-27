import { describe, expect, it } from "vitest";
import { packageTheme } from "./package-theme";

describe("packageTheme", () => {
  it("maps the seeded categories by name, ignoring case and spaces", () => {
    expect(packageTheme("Harian", 30).key).toBe("harian");
    expect(packageTheme(" mingguan ", 1).key).toBe("mingguan");
    expect(packageTheme("BULANAN", 7).key).toBe("bulanan");
  });

  it("falls back to validity for categories created by an admin", () => {
    expect(packageTheme("Malam", 1).key).toBe("harian");
    expect(packageTheme("Gaming", 10).key).toBe("mingguan");
    expect(packageTheme("Streaming", 30).key).toBe("bulanan");
  });
});
