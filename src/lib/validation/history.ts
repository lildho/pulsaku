import type { ProductType, TransactionStatus } from "@/generated/prisma/client";
import { nextJakartaDay, parseJakartaDay } from "@/lib/date-range";

// FR-HIS-02: history filters come from the query string. Invalid values are
// ignored (treated as "no filter") instead of failing the page.

export const HISTORY_PAGE_SIZE = 10;

const STATUSES: TransactionStatus[] = ["PENDING", "PAID", "FAILED", "CANCELLED"];
const TYPES: Record<string, ProductType> = { pulsa: "PULSA", paket: "PAKET" };

export type HistoryFilter = {
  status?: TransactionStatus;
  type?: ProductType;
  /** Inclusive start (00:00 WIB of "dari"). */
  from?: Date;
  /** Exclusive end (00:00 WIB of the day after "sampai"). */
  to?: Date;
  /** Raw "dari" / "sampai" values, echoed back into the form. */
  fromInput?: string;
  toInput?: string;
  invoice?: string;
  page: number;
};

type Params = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

export function parseHistoryFilter(params: Params): HistoryFilter {
  const status = one(params.status)?.toUpperCase() as TransactionStatus | undefined;
  const type = TYPES[one(params.jenis) ?? ""];
  const invoice = one(params.q)?.trim().toUpperCase().slice(0, 30) || undefined;
  const page = Number(one(params.page));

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

  return {
    status: status && STATUSES.includes(status) ? status : undefined,
    type,
    from: from ?? undefined,
    to: to ? nextJakartaDay(to) : undefined,
    fromInput,
    toInput,
    invoice,
    page: Number.isInteger(page) && page > 0 ? page : 1,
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
