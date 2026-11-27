import type { ProductType, TransactionStatus } from "@/generated/prisma/client";
import { nextJakartaDay, parseJakartaDay } from "@/lib/date-range";

// FR-HIS-02: history filters come from the query string. Invalid values are
// ignored (treated as "no filter") instead of failing the page.

export const HISTORY_PAGE_SIZE = 10;

export const STATUSES: TransactionStatus[] = ["PENDING", "PAID", "FAILED", "CANCELLED"];
const TYPES: Record<string, ProductType> = { pulsa: "PULSA", paket: "PAKET" };

export type HistoryFilter = DateRange & {
  status?: TransactionStatus;
  type?: ProductType;
  invoice?: string;
  page: number;
};

export type Params = Record<string, string | string[] | undefined>;

export const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

export type DateRange = { from?: Date; to?: Date; fromInput?: string; toInput?: string };

/**
 * `dari` / `sampai` ("YYYY-MM-DD", Jakarta days, inclusive) as [from, to).
 * Invalid dates are dropped; a reversed range is swapped.
 */
export function parseDateRange(params: Params): DateRange {
  let fromInput = one(params.dari);
  let toInput = one(params.sampai);
  let from = parseJakartaDay(fromInput);
  let to = parseJakartaDay(toInput);
  if (!from) fromInput = undefined;
  if (!to) toInput = undefined;
  // A reversed range is almost certainly a typo: swap rather than show nothing.
  if (from && to && from > to) {
    [from, to] = [to, from];
    [fromInput, toInput] = [toInput, fromInput];
  }
  return { from: from ?? undefined, to: to ? nextJakartaDay(to) : undefined, fromInput, toInput };
}

/** Positive integer page from the query string, 1 otherwise. */
export function parsePage(value: string | string[] | undefined): number {
  const page = Number(one(value));
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function parseHistoryFilter(params: Params): HistoryFilter {
  const status = one(params.status)?.toUpperCase() as TransactionStatus | undefined;
  const type = TYPES[one(params.jenis) ?? ""];
  const invoice = one(params.q)?.trim().toUpperCase().slice(0, 30) || undefined;

  return {
    status: status && STATUSES.includes(status) ? status : undefined,
    type,
    ...parseDateRange(params),
    invoice,
    page: parsePage(params.page),
  };
}

/** Query string for the history page; filters that are not set are left out. */
export function historyHref(filter: HistoryFilter, page = filter.page): string {
  const params = new URLSearchParams();
  if (filter.invoice) params.set("q", filter.invoice);
  if (filter.status) params.set("status", filter.status.toLowerCase());
  if (filter.type) params.set("jenis", filter.type.toLowerCase());
  if (filter.fromInput) params.set("dari", filter.fromInput);
  if (filter.toInput) params.set("sampai", filter.toInput);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/riwayat?${qs}` : "/riwayat";
}

export const hasActiveFilter = (f: HistoryFilter) => Boolean(f.status || f.type || f.from || f.to || f.invoice);
