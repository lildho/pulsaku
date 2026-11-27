import type { TransactionStatus } from "@/generated/prisma/client";
import { type DateRange, one, type Params, parseDateRange, parsePage, STATUSES } from "@/lib/validation/history";

// Query-string filters for the admin transaction and user lists (FR-TRX-01,
// FR-USR-01). Invalid values are ignored, as in the customer history.

export const ADMIN_PAGE_SIZE = 10;

export type AdminTransactionFilter = DateRange & {
  status?: TransactionStatus;
  /** Matches the invoice number or the customer's name. */
  search?: string;
  page: number;
};

export function parseAdminTransactionFilter(params: Params): AdminTransactionFilter {
  const status = one(params.status)?.toUpperCase() as TransactionStatus | undefined;
  return {
    status: status && STATUSES.includes(status) ? status : undefined,
    search: one(params.q)?.trim().slice(0, 50) || undefined,
    ...parseDateRange(params),
    page: parsePage(params.page),
  };
}

/** List URL with the filters, plus an optional open detail drawer. */
export function adminTransactionsHref(filter: AdminTransactionFilter, extra: { page?: number; detail?: string } = {}): string {
  const params = new URLSearchParams();
  if (filter.search) params.set("q", filter.search);
  if (filter.status) params.set("status", filter.status.toLowerCase());
  if (filter.fromInput) params.set("dari", filter.fromInput);
  if (filter.toInput) params.set("sampai", filter.toInput);
  const page = extra.page ?? filter.page;
  if (page > 1) params.set("page", String(page));
  if (extra.detail) params.set("detail", extra.detail);
  const qs = params.toString();
  return qs ? `/admin/transaksi?${qs}` : "/admin/transaksi";
}

export type AdminUserFilter = { search?: string; page: number };

export function parseAdminUserFilter(params: Params): AdminUserFilter {
  return { search: one(params.q)?.trim().slice(0, 50) || undefined, page: parsePage(params.page) };
}

export function adminUsersHref(filter: AdminUserFilter, extra: { page?: number; detail?: number } = {}): string {
  const params = new URLSearchParams();
  if (filter.search) params.set("q", filter.search);
  const page = extra.page ?? filter.page;
  if (page > 1) params.set("page", String(page));
  if (extra.detail) params.set("detail", String(extra.detail));
  const qs = params.toString();
  return qs ? `/admin/pengguna?${qs}` : "/admin/pengguna";
}

/**
 * Only same-section relative paths are accepted as a post-action return URL,
 * so a forged form cannot redirect elsewhere.
 */
export function safeReturnPath(value: unknown, section: "/admin/transaksi" | "/admin/pengguna"): string {
  if (typeof value !== "string") return section;
  if (value !== section && !value.startsWith(`${section}?`)) return section;
  return value;
}
