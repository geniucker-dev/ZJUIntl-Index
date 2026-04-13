import { ref, watch } from 'vue'
import { getSafeStorage, type SafeStorage } from '../lib/storage'
import type { Theme } from '../types'

const STORAGE_KEY = 'zjuintl:theme'

export function resolveInitialTheme(storage: SafeStorage): Theme {
  const stored = storage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') {
    return stored
  }

  return 'light'
}


export function applyTheme(theme: Theme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme
  }
}

export function useTheme(options?: { storage?: SafeStorage }) {
  const storage = options?.storage ?? getSafeStorage()
  const theme = ref<Theme>(resolveInitialTheme(storage))

  watch(
    theme,
    (value) => {
      applyTheme(value)
      storage.setItem(STORAGE_KEY, value)
    },
    { immediate: true }
  )
  return {
    theme,
    toggleTheme() {
      theme.value = theme.value === 'light' ? 'dark' : 'light'
      return theme.value
    }
  }
}
