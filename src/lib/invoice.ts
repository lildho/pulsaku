const jakartaDateParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Calendar date in Asia/Jakarta as "YYYYMMDD". */
export function jakartaDateKey(date: Date): string {
  const parts = jakartaDateParts.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}${get("month")}${get("day")}`;
}

/** Invoice prefix for a Jakarta calendar day, e.g. "INV-20261127-". */
export function invoicePrefix(date: Date): string {
  return `INV-${jakartaDateKey(date)}-`;
}

/**
 * Formats an invoice number "INV-YYYYMMDD-NNNN" (PRD section 5, rule 6).
 * The date uses Asia/Jakarta; seq is the per-day sequence starting at 1.
 */
export function formatInvoiceNo(date: Date, seq: number): string {
  if (!Number.isInteger(seq) || seq < 1 || seq > 9999) {
    throw new Error(`Nomor urut invoice tidak valid: ${seq}`);
  }
  return `${invoicePrefix(date)}${String(seq).padStart(4, "0")}`;
}

/**
 * Next per-day sequence after the highest invoice of that day, or 1 when the
 * day has none yet. `lastInvoiceNo` must share the day's prefix.
 */
export function nextInvoiceSeq(lastInvoiceNo: string | null): number {
  if (!lastInvoiceNo) return 1;
  const seq = Number(lastInvoiceNo.slice(-4));
  if (!Number.isInteger(seq)) throw new Error(`Nomor invoice tidak valid: ${lastInvoiceNo}`);
  return seq + 1;
}
