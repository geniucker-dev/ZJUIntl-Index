import { describe, expect, it, vi } from 'vitest'
import { useSearch, buildSearchUrl, resolveInitialEngineId } from '../src/composables/useSearch'
import { createMemoryStorage } from '../src/lib/storage'
import type { SearchEngine } from '../src/types'

const engines: SearchEngine[] = [
  {
    id: 'google',
    label: { zh: '谷歌', en: 'Google' },
    template: 'https://google.com/search?q={query}'
  },
  {
    id: 'bing',
    label: { zh: '必应', en: 'Bing' },
    template: 'https://bing.com/search?q={query}'
  }
]

describe('useSearch', () => {
  it('builds encoded outbound urls', () => {
    expect(buildSearchUrl(engines[0].template, 'hello world')).toBe(
      'https://google.com/search?q=hello%20world'
    )
  })

  it('restores persisted engine selection', () => {
    const storage = createMemoryStorage(new Map([['zjuintl:search-engine', 'bing']]))
    expect(resolveInitialEngineId(engines, storage)).toBe('bing')
  })

  it('does not navigate for empty queries and trims whitespace on submit', () => {
    const storage = createMemoryStorage()
    const navigate = vi.fn()
    const search = useSearch(engines, { storage, navigate })

    search.query.value = '   '
    expect(search.submitSearch()).toEqual({ navigated: false })

    search.query.value = '  campus life  '
    expect(search.submitSearch()).toEqual({
      navigated: true,
      url: 'https://google.com/search?q=campus%20life'
    })
    expect(navigate).toHaveBeenCalledWith('https://google.com/search?q=campus%20life')
  })
})
