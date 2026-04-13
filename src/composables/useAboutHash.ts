import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useAboutHash(hash = '#about') {
  const isOpen = ref(false)

  const syncFromHash = () => {
    isOpen.value = typeof window !== 'undefined' && window.location.hash === hash
  }

  const open = () => {
    if (typeof window !== 'undefined') {
      history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
    }
    isOpen.value = true
  }

  const close = () => {
    if (typeof window !== 'undefined') {
      history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
    }
    isOpen.value = false
  }

  onMounted(() => {
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('hashchange', syncFromHash)
  })

  return {
    isOpen,
    open,
    close,
    syncFromHash
  }
}
