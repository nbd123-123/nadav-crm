/** Phone normalisation for WhatsApp links and duplicate detection. */

/**
 * Turn a phone as people type it into international digits without "+":
 * "054-2233091" → "972542233091", "+44 7700 900123" → "447700900123".
 * Returns null when it cannot be a real number.
 */
export function toInternational(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  let digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) {
    // already international
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0")) {
    digits = "972" + digits.slice(1); // Israeli local number
  } else if (!digits.startsWith("972") && digits.length <= 9) {
    digits = "972" + digits; // "542233091" typed without the leading 0
  }
  if (digits.length < 9 || digits.length > 15) return null;
  if (digits.startsWith("972") && (digits.length < 11 || digits.length > 12)) return null;
  return digits;
}

/** wa.me link that opens a chat with this number, or null if the number is unusable. */
export function whatsappUrl(raw: string | null | undefined): string | null {
  const intl = toInternational(raw);
  return intl ? `https://wa.me/${intl}` : null;
}
