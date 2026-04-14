<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import HomepageLayout from './components/homepage/HomepageLayout.vue'
import RdPage from './components/rd/RdPage.vue'
import { buildHomepageModel } from './components/homepage/model'
import { loadSiteData } from './content'
import { useAboutHash } from './composables/useAboutHash'
import { useLocale } from './composables/useLocale'
import { useSearch } from './composables/useSearch'
import { useTheme } from './composables/useTheme'
import { navigateTo } from './lib/navigation'

type SearchPanelExpose = {
  focusInput: () => void
}

const data = loadSiteData()
const { locale, toggleLocale } = useLocale()
const { theme, toggleTheme } = useTheme()
const { isOpen, open, close } = useAboutHash('#about')
const { query, selectedEngineId, setEngine, submitSearch } = useSearch(data.searchEngines, {
  navigate: navigateTo,
})
const pathname = ref(window.location.pathname)

const searchPanel = ref<SearchPanelExpose | null>(null)
const isRedirectPage = computed(() => pathname.value === '/rd')

const model = computed(() =>
  buildHomepageModel({
    data,
    locale: locale.value,
    theme: theme.value,
    query: query.value,
    selectedEngineId: selectedEngineId.value,
    isAboutOpen: isOpen.value,
  })
)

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
  window.addEventListener('popstate', syncPathname)
})

onBeforeUnmount(() => {
  window.removeEventListener('popstate', syncPathname)
})
</script>

<template>
  <RdPage
    v-if="isRedirectPage"
  />
  <HomepageLayout
    v-else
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
</template>
