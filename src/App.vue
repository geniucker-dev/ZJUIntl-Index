<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import NotFoundPage from './components/NotFoundPage.vue'
import HomepageLayout from './components/homepage/HomepageLayout.vue'
import RdPage from './components/rd/RdPage.vue'
import { buildHomepageModel } from './components/homepage/model'
import { loadSiteData } from './content'
import { useAboutHash } from './composables/useAboutHash'
import { useLocale } from './composables/useLocale'
import { useSearch } from './composables/useSearch'
import { useTheme } from './composables/useTheme'
import { navigateTo, subscribeToLocationChanges } from './lib/navigation'

type SearchPanelExpose = {
  focusInput: () => void
}

const pathname = ref(window.location.pathname)
const routeKind = computed<'home' | 'rd' | 'not-found'>(() => {
  if (pathname.value === '/') return 'home'
  if (pathname.value === '/rd') return 'rd'
  return 'not-found'
})

const data = computed(() => {
  if (routeKind.value !== 'home') return null
  return loadSiteData()
})
const { locale, toggleLocale } = useLocale()
const { theme, toggleTheme } = useTheme()
const { isOpen, open, close } = useAboutHash('#about')
const { query, selectedEngineId, setEngine, submitSearch } = useSearch(() => data.value?.searchEngines ?? [], {
  navigate: navigateTo,
})

const searchPanel = ref<SearchPanelExpose | null>(null)
let stopLocationSync: (() => void) | null = null

const model = computed(() => {
  if (!data.value) {
    throw new Error('Homepage model should only be accessed on the home route')
  }

  return buildHomepageModel({
    data: data.value,
    locale: locale.value,
    theme: theme.value,
    query: query.value,
    selectedEngineId: selectedEngineId.value,
    isAboutOpen: isOpen.value,
  })
})

function onSubmit() {
  const result = submitSearch()
  if (!result.navigated) {
    searchPanel.value?.focusInput()
  }
}

function syncPathname() {
  pathname.value = window.location.pathname
}

onMounted(() => {
  stopLocationSync = subscribeToLocationChanges(syncPathname)
})

onBeforeUnmount(() => {
  stopLocationSync?.()
  stopLocationSync = null
})
</script>

<template>
  <RdPage
    v-if="routeKind === 'rd'"
  />
  <HomepageLayout
    v-else-if="routeKind === 'home'"
    ref="searchPanel"
    :model="model"
    @open-about="open"
    @close-about="close"
    @toggle-locale="toggleLocale"
    @toggle-theme="toggleTheme"
    @update-query="query = $event"
    @update-engine="setEngine"
    @submit-search="onSubmit"
  />
  <NotFoundPage
    v-else
    :locale="locale"
    :theme="theme"
    @toggle-locale="toggleLocale"
    @toggle-theme="toggleTheme"
  />
</template>
