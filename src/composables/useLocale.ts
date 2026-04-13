import { computed, ref, watch } from 'vue'
import { getSafeStorage, type SafeStorage } from '../lib/storage'
import { localize } from '../lib/localize'
import type { Locale, LocalizedText } from '../types'

const STORAGE_KEY = 'zjuintl:locale'

export interface LocaleApi {
  locale: ReturnType<typeof ref<Locale>>
  toggleLocale: () => Locale
  t: (text: LocalizedText) => string
}

export function resolveInitialLocale(storage: SafeStorage): Locale {
  const stored = storage.getItem(STORAGE_KEY)
  if (stored === 'zh' || stored === 'en') {
    return stored
  }
  return 'zh'
}

function applyDocumentLanguage(locale: Locale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
  }
}

export function useLocale(options?: { storage?: SafeStorage }): LocaleApi {
  const storage = options?.storage ?? getSafeStorage()
  const locale = ref<Locale>(resolveInitialLocale(storage))

  watch(
    locale,
    (value) => {
      applyDocumentLanguage(value)
    },
    { immediate: true }
  )

  const toggleLocale = () => {
    locale.value = locale.value === 'en' ? 'zh' : 'en'
    storage.setItem(STORAGE_KEY, locale.value)
    return locale.value
  }

  const activeLocale = computed(() => locale.value)

  return {
    locale,
    toggleLocale,
    t(text) {
      return localize(text, activeLocale.value)
    }
  }
}
