// Calendar days in Asia/Jakarta (UTC+7, no daylight saving) as UTC instants.
// Filters and reports group by the Jakarta day (see CLAUDE.md "Waktu").

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Parses "YYYY-MM-DD" (the value of <input type="date">) into the UTC instant
 * at 00:00 WIB of that day, or null when the text is not a real date.
 */
export function parseJakartaDay(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, y, m, d] = match.map(Number) as [number, number, number, number];
  const utc = Date.UTC(y, m - 1, d);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return new Date(utc - JAKARTA_OFFSET_MS);
}

/** 00:00 WIB of the following day; use as an exclusive upper bound. */
export function nextJakartaDay(dayStart: Date): Date {
  return new Date(dayStart.getTime() + DAY_MS);
}

/** "YYYY-MM-DD" of the Jakarta day containing `date` (for <input type="date">). */
export function toJakartaDayInput(date: Date): string {
  return new Date(date.getTime() + JAKARTA_OFFSET_MS).toISOString().slice(0, 10);
}
