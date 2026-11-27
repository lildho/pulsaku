import { nextJakartaDay, parseJakartaDay, toJakartaDayInput } from "@/lib/date-range";
import { one, type Params } from "@/lib/validation/history";

// Sales report helpers (FR-ADM-DASH-02, FR-REP-01). Only PAID transactions
// count, grouped by the Asia/Jakarta day of the transaction (createdAt), the
// same date the admin transaction list filters on.

const DAY_MS = 24 * 60 * 60 * 1000;
/** Longest range the report accepts, so the daily chart stays readable. */
export const MAX_REPORT_DAYS = 366;

export type ReportRange = {
  /** 00:00 WIB of the first day (inclusive). */
  from: Date;
  /** 00:00 WIB of the day after the last day (exclusive). */
  to: Date;
  fromInput: string;
  toInput: string;
  /** True when the requested range was longer than MAX_REPORT_DAYS. */
  clamped: boolean;
};

/** The last `days` Jakarta days ending today. */
export function lastDays(days: number, now = new Date()): ReportRange {
  const today = parseJakartaDay(toJakartaDayInput(now))!;
  const from = new Date(today.getTime() - (days - 1) * DAY_MS);
  return { from, to: nextJakartaDay(today), fromInput: toJakartaDayInput(from), toInput: toJakartaDayInput(today), clamped: false };
}

/** From the 1st of the current Jakarta month to today. */
export function thisMonth(now = new Date()): ReportRange {
  const todayInput = toJakartaDayInput(now);
  const from = parseJakartaDay(`${todayInput.slice(0, 8)}01`)!;
  const today = parseJakartaDay(todayInput)!;
  return { from, to: nextJakartaDay(today), fromInput: toJakartaDayInput(from), toInput: todayInput, clamped: false };
}

/**
 * `dari` / `sampai` from the query string. A missing or invalid end falls
 * back to the default (last 7 days); a reversed range is swapped.
 */
export function parseReportRange(params: Params, now = new Date()): ReportRange {
  let from = parseJakartaDay(one(params.dari));
  let to = parseJakartaDay(one(params.sampai));
  if (!from || !to) {
    if (!from && !to) return lastDays(7, now);
    from ??= to;
    to ??= from;
  }
  if (from! > to!) [from, to] = [to, from];
  let clamped = false;
  if ((to!.getTime() - from!.getTime()) / DAY_MS + 1 > MAX_REPORT_DAYS) {
    from = new Date(to!.getTime() - (MAX_REPORT_DAYS - 1) * DAY_MS);
    clamped = true;
  }
  return { from: from!, to: nextJakartaDay(to!), fromInput: toJakartaDayInput(from!), toInput: toJakartaDayInput(to!), clamped };
}

export function reportHref(path: "/admin/laporan" | "/admin/laporan/export", range: Pick<ReportRange, "fromInput" | "toInput">) {
  return `${path}?${new URLSearchParams({ dari: range.fromInput, sampai: range.toInput })}`;
}

export type DailyRevenue = { day: string; revenue: number; count: number };

/** One entry per Jakarta day in [from, to), days without sales are 0. */
export function bucketByJakartaDay(rows: { createdAt: Date; amount: number }[], from: Date, to: Date): DailyRevenue[] {
  const days = new Map<string, DailyRevenue>();
  for (let t = from.getTime(); t < to.getTime(); t += DAY_MS) {
    const day = toJakartaDayInput(new Date(t));
    days.set(day, { day, revenue: 0, count: 0 });
  }
  for (const row of rows) {
    const bucket = days.get(toJakartaDayInput(row.createdAt));
    if (!bucket) continue;
    bucket.revenue += row.amount;
    bucket.count += 1;
  }
  return [...days.values()];
}

/** RFC 4180 CSV with a BOM so spreadsheet apps read UTF-8 correctly. */
export function toCsv(rows: (string | number)[][]): string {
  const cell = (value: string | number) => {
    const text = String(value);
    // Leading =, +, -, @ would run as a formula in spreadsheet apps.
    const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return `﻿${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
}
