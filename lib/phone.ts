/**
 * Normalizes Pakistani phone numbers to standard format: 03XX-XXXXXXX
 * Accepts:
 *   0300-1234567
 *   03001234567
 *   0300 1234567
 *   +923001234567
 *   923001234567
 *   3001234567
 * Returns null if invalid.
 */
export function normalizePakistanPhone(phone: string): string | null {
  if (!phone) return null;

  // Remove spaces, dashes, parens
  const cleaned = phone.replace(/[\s\-()]/g, "");
  let n = cleaned;

  // +923001234567 → 03001234567
  if (n.startsWith("+92")) {
    n = "0" + n.slice(3);
  }
  // 923001234567 → 03001234567 (12 digits starting with 92, no +)
  else if (n.startsWith("92") && n.length === 12) {
    n = "0" + n.slice(2);
  }
  // 3001234567 → 03001234567 (10 digits, no leading 0)
  else if (n.startsWith("3") && n.length === 10) {
    n = "0" + n;
  }

  // Now must be 11 digits starting with 03
  if (!/^03\d{9}$/.test(n)) return null;

  return `${n.slice(0, 4)}-${n.slice(4)}`;
}