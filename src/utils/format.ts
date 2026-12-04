// Pure formatting helpers. The locale is a parameter, so they work the same
// in components, stores and tests.

export function formatNumber(value: number, locale: string, maxDigits = 1): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: maxDigits }).format(value)
}

/** Formats power given in kW, switching to MW from 1000 kW up. */
export function formatPower(kw: number, locale: string): string {
  if (Math.abs(kw) >= 1000) {
    return `${formatNumber(kw / 1000, locale, 2)} MW`
  }
  return `${formatNumber(kw, locale, 0)} kW`
}

/** Formats a difference with an explicit sign, e.g. "+2.5" or "−3". */
export function formatSigned(value: number, locale: string, maxDigits = 1): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: maxDigits, signDisplay: 'exceptZero' }).format(value)
}
