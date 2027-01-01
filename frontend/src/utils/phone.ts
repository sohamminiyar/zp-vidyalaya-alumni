/**
 * Splits a stored phone string that may contain multiple numbers (e.g. "98xxx / 97xxx").
 */
export function splitPhoneNumbers(raw: string): string[] {
  return raw
    .split(/[/,;|]+/)
    .map((part) => part.trim())
    .filter(Boolean)
}

/**
 * Returns a safe `tel:` href for a phone string.
 */
export function getTelHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '')
  return `tel:${digits}`
}

/**
 * Builds an official `https://wa.me/<number>` deep link that opens the contact
 * directly in the WhatsApp app (mobile) or WhatsApp Web (desktop).
 * Assumes 10-digit numbers without a country code are Indian (+91).
 */
export function getWhatsAppHref(
  rawPhone: string,
  defaultCountryCode = '91',
): string | null {
  const digits = rawPhone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `https://wa.me/${defaultCountryCode}${digits}`
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `https://wa.me/${defaultCountryCode}${digits.slice(1)}`
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return `https://wa.me/${digits}`
  }
  return null
}
