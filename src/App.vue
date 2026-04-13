<script setup lang="ts">
import { computed, ref } from 'vue'
import HomepageLayout from './components/homepage/HomepageLayout.vue'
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

const { data } = loadSiteData()
const { locale, toggleLocale } = useLocale()
const { theme, toggleTheme } = useTheme()
const { isOpen, open, close } = useAboutHash(
  data.utility.find((item) => item.kind === 'about')?.hash ?? '#about'
)
const { query, selectedEngineId, setEngine, submitSearch } = useSearch(data.searchEngines, {
  navigate: navigateTo,
})

const searchPanel = ref<SearchPanelExpose | null>(null)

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
</script>

<template>
  <HomepageLayout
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
