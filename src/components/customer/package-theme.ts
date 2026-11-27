// Visual theme of a data package card (/paket-data). Display only: it never
// affects price or rules. Known category names get their own look; any other
// category an admin creates falls back to the theme closest to its validity.

export type PackageThemeKey = "harian" | "mingguan" | "bulanan";

export type PackageTheme = {
  key: PackageThemeKey;
  /** Tailwind utility that sets the --pkg-* colour variables (globals.css). */
  className: string;
  icon: string;
  tagline: string;
};

const THEMES: Record<PackageThemeKey, PackageTheme> = {
  harian: { key: "harian", className: "pkg-theme-harian", icon: "bolt", tagline: "Kilat untuk hari ini" },
  mingguan: { key: "mingguan", className: "pkg-theme-mingguan", icon: "rocket_launch", tagline: "Pas untuk seminggu" },
  bulanan: { key: "bulanan", className: "pkg-theme-bulanan", icon: "diamond", tagline: "Hemat sebulan penuh" },
};

export function packageTheme(category: string, validityDays: number): PackageTheme {
  const key = category.trim().toLowerCase();
  if (key in THEMES) return THEMES[key as PackageThemeKey];
  if (validityDays <= 3) return THEMES.harian;
  if (validityDays <= 14) return THEMES.mingguan;
  return THEMES.bulanan;
}
