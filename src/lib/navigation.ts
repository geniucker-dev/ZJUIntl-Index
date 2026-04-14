const LOCATION_CHANGE_EVENT = 'zjuintl:locationchange'

let historyPatchCount = 0
let originalPushState: History['pushState'] | null = null
let originalReplaceState: History['replaceState'] | null = null

export function navigateTo(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

function dispatchLocationChange() {
  window.dispatchEvent(new Event(LOCATION_CHANGE_EVENT))
}

function patchHistory() {
  if (historyPatchCount > 0) {
    historyPatchCount += 1
    return
  }

  originalPushState = history.pushState.bind(history)
  originalReplaceState = history.replaceState.bind(history)

  history.pushState = function (...args) {
    originalPushState?.(...args)
    dispatchLocationChange()
  }

  history.replaceState = function (...args) {
    originalReplaceState?.(...args)
    dispatchLocationChange()
  }

  historyPatchCount = 1
}

function unpatchHistory() {
  if (historyPatchCount === 0) return

  historyPatchCount -= 1
  if (historyPatchCount > 0) return

  if (originalPushState) {
    history.pushState = originalPushState
  }
  if (originalReplaceState) {
    history.replaceState = originalReplaceState
  }

  originalPushState = null
  originalReplaceState = null
}

export function subscribeToLocationChanges(listener: () => void): () => void {
  patchHistory()
  window.addEventListener('popstate', listener)
  window.addEventListener(LOCATION_CHANGE_EVENT, listener)

  return () => {
    window.removeEventListener('popstate', listener)
    window.removeEventListener(LOCATION_CHANGE_EVENT, listener)
    unpatchHistory()
  }
}
