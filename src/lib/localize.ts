import type { Locale, LocalizedText } from '../types'

export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale] ?? text.en ?? text.zh
}
