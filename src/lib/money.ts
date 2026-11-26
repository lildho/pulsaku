const rupiahFormatter = new Intl.NumberFormat("id-ID");

/**
 * Formats an integer rupiah amount for display, e.g. 50000 -> "Rp 50.000".
 * Money is always stored as Int rupiah (PRD section 5, rule 1).
 */
export function formatRupiah(amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new Error(`Nilai uang harus bilangan bulat rupiah: ${amount}`);
  }
  const sign = amount < 0 ? "-" : "";
  return `${sign}Rp ${rupiahFormatter.format(Math.abs(amount))}`;
}
