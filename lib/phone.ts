/** Arabic digits as 0 to 9. Spaced out in a field they would show their groups in reverse. */
export const latinDigits = (typed: string) =>
  typed.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x6f0));

/**
 * Reads a phone number the way people type it here: 03 123 456, 70123456,
 * 00961..., with Arabic digits or without. Anything from another country needs
 * its code. Returns it written out in full, or null if it can't be a number.
 */
export function readPhone(typed: string): string | null {
  const plain = latinDigits(typed)
    .replace(/[\s().\-/\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/^00/, "+");
  if (!/^\+?\d+$/.test(plain)) return null;
  const digits = plain.replace("+", "");
  const abroad = plain.startsWith("+") && !digits.startsWith("961");
  if (abroad) return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  // Landlines and 03 have seven digits after the zero, the other mobiles eight.
  const local = digits.replace(/^961(?=\d{7})/, "").replace(/^0/, "");
  if (!/^(?:[13-9]\d{6}|[78]\d{7})$/.test(local)) return null;
  return `+961 ${local.slice(0, -6)} ${local.slice(-6, -3)} ${local.slice(-3)}`;
}
