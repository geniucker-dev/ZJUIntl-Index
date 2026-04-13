export interface SafeStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem?(key: string): void
  clear?(): void
}

export function createMemoryStorage(seed = new Map<string, string>()): SafeStorage {
  return {
    getItem(key) {
      return seed.has(key) ? seed.get(key)! : null
    },
    setItem(key, value) {
      seed.set(key, value)
    },
    removeItem(key) {
      seed.delete(key)
    },
    clear() {
      seed.clear()
    }
  }
}

export function getSafeStorage(): SafeStorage {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createMemoryStorage()
    }

    const probeKey = '__zjuintl_probe__'
    window.localStorage.setItem(probeKey, '1')
    window.localStorage.removeItem(probeKey)
    return window.localStorage
  } catch {
    return createMemoryStorage()
  }
}
