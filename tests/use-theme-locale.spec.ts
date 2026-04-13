import { nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import { useLocale, resolveInitialLocale } from '../src/composables/useLocale'
import { applyTheme, resolveInitialTheme, useTheme } from '../src/composables/useTheme'
import { createMemoryStorage } from '../src/lib/storage'

describe('useLocale', () => {
  it('prefers stored locale', () => {
    const storage = createMemoryStorage(new Map([['zjuintl:locale', 'en']]))
    expect(resolveInitialLocale(storage)).toBe('en')
  })

  it('defaults to chinese without a stored preference and persists toggles', () => {
    const storage = createMemoryStorage()
    const locale = useLocale({ storage })

    expect(locale.locale.value).toBe('zh')
    expect(locale.toggleLocale()).toBe('en')
  })

  it('syncs document language after toggles', async () => {
    const storage = createMemoryStorage()
    const locale = useLocale({ storage })

    locale.toggleLocale()
    await nextTick()
    expect(storage.getItem('zjuintl:locale')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })
})

describe('useTheme', () => {
  it('prefers stored theme', () => {
    const storage = createMemoryStorage(new Map([['zjuintl:theme', 'light']]))
    expect(resolveInitialTheme(storage)).toBe('light')
  })

  it('applies and persists theme changes', async () => {
    const storage = createMemoryStorage()
    const theme = useTheme({ storage })
    await nextTick()

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(theme.toggleTheme()).toBe('dark')
    await nextTick()
    expect(storage.getItem('zjuintl:theme')).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('applies a theme directly', () => {
    applyTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
