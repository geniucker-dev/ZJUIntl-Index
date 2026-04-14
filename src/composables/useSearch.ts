import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { getSafeStorage, type SafeStorage } from '../lib/storage'
import type { SearchEngine } from '../types'

const STORAGE_KEY = 'zjuintl:search-engine'

interface SubmitResult {
  navigated: boolean
  url?: string
}

export function buildSearchUrl(template: string, query: string): string {
  return template.replace('{query}', encodeURIComponent(query.trim()))
}

export function resolveInitialEngineId(engines: SearchEngine[], storage: SafeStorage): string {
  const stored = storage.getItem(STORAGE_KEY)
  if (stored && engines.some((engine) => engine.id === stored)) {
    return stored
  }
  return engines[0]?.id ?? ''
}

export function useSearch(
  engines: MaybeRefOrGetter<SearchEngine[]>,
  options?: { storage?: SafeStorage; navigate?: (url: string) => void }
) {
  const storage = options?.storage ?? getSafeStorage()
  const query = ref('')
  const availableEngines = computed(() => toValue(engines))
  const selectedEngineId = ref('')

  watch(
    availableEngines,
    (currentEngines) => {
      if (!currentEngines.some((engine) => engine.id === selectedEngineId.value)) {
        selectedEngineId.value = resolveInitialEngineId(currentEngines, storage)
      }
    },
    { immediate: true }
  )

  const selectedEngine = computed(
    () => availableEngines.value.find((engine) => engine.id === selectedEngineId.value) ?? availableEngines.value[0]
  )

  const setEngine = (id: string) => {
    if (availableEngines.value.some((engine) => engine.id === id)) {
      selectedEngineId.value = id
      storage.setItem(STORAGE_KEY, id)
    }
  }

  const submitSearch = (): SubmitResult => {
    const trimmed = query.value.trim()
    if (!trimmed || !selectedEngine.value) {
      return { navigated: false }
    }

    const url = buildSearchUrl(selectedEngine.value.template, trimmed)
    storage.setItem(STORAGE_KEY, selectedEngine.value.id)
    options?.navigate?.(url)
    return { navigated: true, url }
  }

  return {
    query,
    selectedEngine,
    selectedEngineId,
    setEngine,
    submitSearch
  }
}
