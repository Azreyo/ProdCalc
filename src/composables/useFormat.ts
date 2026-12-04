import { useI18n } from 'vue-i18n'
import { formatNumber, formatPower, formatSigned } from '@/utils/format'

/** Number formatting bound to the current language (1,5 in Slovak, 1.5 in English). */
export function useFormat() {
  const { locale } = useI18n()

  return {
    num: (value: number, maxDigits = 1) => formatNumber(value, locale.value, maxDigits),
    power: (kw: number) => formatPower(kw, locale.value),
    signed: (value: number, maxDigits = 1) => formatSigned(value, locale.value, maxDigits),
  }
}
