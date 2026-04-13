import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/vue'

afterEach(() => {
  cleanup()
  if (typeof window.localStorage?.clear === 'function') {
    window.localStorage.clear()
  } else {
    window.localStorage?.removeItem?.('zjuintl:locale')
    window.localStorage?.removeItem?.('zjuintl:theme')
    window.localStorage?.removeItem?.('zjuintl:search-engine')
  }
  document.documentElement.removeAttribute('data-theme')
  document.body.innerHTML = ''
  window.history.replaceState({}, '', '/')
})
