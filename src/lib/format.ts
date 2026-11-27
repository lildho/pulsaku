// Display helpers. Times are stored in UTC and shown in Asia/Jakarta (WIB).

const TIME_ZONE = "Asia/Jakarta";
const DAY_MS = 24 * 60 * 60 * 1000;
const MB_PER_GB = 1024;

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dayMonthFormatter = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, day: "numeric", month: "short" });

const monthYearFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  month: "long",
  year: "numeric",
});

const oneDecimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/** "30 Des 2026" */
export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

/** "14:20" (24-hour, WIB) */
export function formatTime(date: Date): string {
  return timeFormatter.format(date).replace(".", ":");
}

/** "30 Des 2026, 14:20" */
export function formatDateTime(date: Date): string {
  return `${formatDate(date)}, ${formatTime(date)}`;
}

/** "30 Des" */
export function formatDayMonth(date: Date): string {
  return dayMonthFormatter.format(date);
}

/** "November 2026" */
export function formatMonthYear(date: Date): string {
  return monthYearFormatter.format(date);
}

/** Whole days from now until `date`, rounded up; 0 or negative once it has passed. */
export function daysUntil(date: Date, now = new Date()): number {
  return Math.ceil((date.getTime() - now.getTime()) / DAY_MS);
}

/** Quota in MB shown as GB with one decimal ("12,7 GB"), or MB below 1 GB ("512 MB"). */
export function formatQuota(mb: number): string {
  if (mb >= MB_PER_GB) return `${oneDecimal.format(mb / MB_PER_GB)} GB`;
  return `${oneDecimal.format(Math.max(0, mb))} MB`;
}

/** Remaining share as a whole percent, clamped to 0-100. */
export function percentLeft(left: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((left / total) * 100)));
}

/** Up to two initials for an avatar, e.g. "Budi Santoso" -> "BS". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}
