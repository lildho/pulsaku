/**
 * Normalizes an Indonesian mobile number (PRD section 5, rule 2):
 * strips spaces, dashes, dots and parentheses, then turns a leading
 * "+62" or "62" into "0".
 */
export function normalizePhone(input: string): string {
  const compact = input.trim().replace(/[\s\-.()]/g, "");
  if (compact.startsWith("+62")) return `0${compact.slice(3)}`;
  if (compact.startsWith("62")) return `0${compact.slice(2)}`;
  return compact;
}

/** True if an already-normalized number starts with "08" and has 10-13 digits. */
export function isValidPhone(normalized: string): boolean {
  return /^08\d{8,11}$/.test(normalized);
}

/** Display format, e.g. "081234567890" -> "0812-3456-7890". */
export function formatPhone(number: string): string {
  return number.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}
