<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { SearchPanelModel, SupportedLocale } from './types'

const props = defineProps<{
  model: SearchPanelModel
  locale: SupportedLocale
}>()

const emit = defineEmits<{
  updateQuery: [value: string]
  updateEngine: [engineId: string]
  submitSearch: []
}>()

const panelRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const engineOptionRefs = ref<HTMLButtonElement[]>([])
const isEngineMenuOpen = ref(false)
const closeMenuTimer = ref<number | null>(null)
const currentPlaceholder = computed(() => props.model.placeholder[props.locale])
const currentEngine = computed(
  () => props.model.engines.find((engine) => engine.id === props.model.currentEngineId) ?? props.model.engines[0]
)
const engineMenuTitle = computed(() => (props.locale === 'zh' ? '请选择搜索引擎：' : 'Choose a search engine:'))

function supportsHoverOpen() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

function clearCloseMenuTimer() {
  if (closeMenuTimer.value !== null) {
    window.clearTimeout(closeMenuTimer.value)
    closeMenuTimer.value = null
  }
}

function closeEngineMenu(options?: { focusTrigger?: boolean }) {
  clearCloseMenuTimer()
  isEngineMenuOpen.value = false
  if (options?.focusTrigger) {
    nextTick(() => {
      triggerRef.value?.focus()
    })
  }
}

function currentEngineIndex() {
  return Math.max(0, props.model.engines.findIndex((engine) => engine.id === props.model.currentEngineId))
}

function focusEngineOption(index: number) {
  nextTick(() => {
    engineOptionRefs.value[index]?.focus()
  })
}

function openEngineMenu(focusIndex?: number) {
  clearCloseMenuTimer()
  isEngineMenuOpen.value = true
  if (typeof focusIndex === 'number') {
    focusEngineOption(focusIndex)
  }
}

function toggleEngineMenu() {
  if (isEngineMenuOpen.value) {
    closeEngineMenu()
    return
  }

  openEngineMenu()
}

function selectEngine(engineId: string) {
  emit('updateEngine', engineId)
  closeEngineMenu()
  nextTick(() => {
    focusInput()
  })
}

function onDocumentPointerDown(event: MouseEvent) {
  if (panelRef.value && event.target instanceof Node && !panelRef.value.contains(event.target)) {
    closeEngineMenu()
  }
}

function scheduleCloseEngineMenu() {
  if (!supportsHoverOpen()) return
  clearCloseMenuTimer()
  closeMenuTimer.value = window.setTimeout(() => {
    closeEngineMenu()
  }, 120)
}

function onTriggerMouseenter() {
  if (!supportsHoverOpen()) return
  openEngineMenu()
}

function onMenuMouseenter() {
  if (!supportsHoverOpen()) return
  clearCloseMenuTimer()
}

function setEngineOptionRef(element: Element | null, index: number) {
  if (element instanceof HTMLButtonElement) {
    engineOptionRefs.value[index] = element
  }
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    openEngineMenu(currentEngineIndex())
    return
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault()
    openEngineMenu(props.model.engines.length - 1)
  }
}

function onOptionKeydown(event: KeyboardEvent, index: number) {
  const lastIndex = props.model.engines.length - 1

  if (event.key === 'Escape') {
    event.preventDefault()
    closeEngineMenu({ focusTrigger: true })
    return
  }

  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    event.preventDefault()
    focusEngineOption(index >= lastIndex ? 0 : index + 1)
    return
  }

  if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    event.preventDefault()
    focusEngineOption(index <= 0 ? lastIndex : index - 1)
    return
  }

  if (event.key === 'Home') {
    event.preventDefault()
    focusEngineOption(0)
    return
  }

  if (event.key === 'End') {
    event.preventDefault()
    focusEngineOption(lastIndex)
  }
}

function focusInput() {
  inputRef.value?.focus()
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentPointerDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentPointerDown)
  clearCloseMenuTimer()
})

defineExpose({ focusInput })
</script>

<template>
  <section
    ref="panelRef"
    class="search-panel"
    aria-labelledby="search-panel-title"
  >
    <h2
      id="search-panel-title"
      class="search-panel__title"
    >
      {{ model.label[locale] }}
    </h2>

    <div class="search-panel__shell">
      <form
        class="search-panel__form"
        @submit.prevent="emit('submitSearch')"
      >
        <button
          ref="triggerRef"
          type="button"
          class="search-panel__engine-trigger"
          data-testid="search-engine-trigger"
          :aria-label="model.engineLabel[locale]"
          aria-controls="search-engine-listbox"
          :aria-expanded="isEngineMenuOpen"
          aria-haspopup="listbox"
          @click="toggleEngineMenu"
          @keydown="onTriggerKeydown"
          @mouseenter="onTriggerMouseenter"
          @mouseleave="scheduleCloseEngineMenu"
        >
          <span
            class="search-panel__engine-badge"
            aria-hidden="true"
          >
            <img
              class="search-panel__engine-icon"
              :src="currentEngine.iconUrl"
              alt=""
              loading="eager"
              decoding="async"
            >
          </span>
          <span class="search-panel__sr-only">{{ currentEngine.label[locale] }}</span>
        </button>

        <label class="search-panel__query-field">
          <span class="search-panel__sr-only">{{ model.label[locale] }}</span>
          <input
            ref="inputRef"
            :value="model.query"
            class="search-panel__input"
            type="search"
            name="query"
            :placeholder="currentPlaceholder"
            autocomplete="off"
            @focus="closeEngineMenu"
            @input="emit('updateQuery', ($event.target as HTMLInputElement).value)"
          >
        </label>

        <button
          class="search-panel__submit"
          type="submit"
        >
          {{ model.submitLabel[locale] }}
        </button>
      </form>

      <div
        v-if="isEngineMenuOpen"
        class="search-panel__engine-menu"
        @mouseenter="onMenuMouseenter"
        @mouseleave="scheduleCloseEngineMenu"
      >
        <p class="search-panel__engine-menu-title">
          {{ engineMenuTitle }}
        </p>
        <div
          id="search-engine-listbox"
          class="search-panel__engine-grid"
          role="listbox"
          :aria-label="model.engineLabel[locale]"
        >
          <button
            v-for="(engine, index) in model.engines"
            :key="engine.id"
            :ref="(element) => setEngineOptionRef(element, index)"
            type="button"
            role="option"
            class="search-panel__engine-option"
            :class="{ 'search-panel__engine-option--active': engine.id === model.currentEngineId }"
            :data-engine-id="engine.id"
            :aria-selected="engine.id === model.currentEngineId"
            @keydown="onOptionKeydown($event, index)"
            @click="selectEngine(engine.id)"
          >
            <span
              class="search-panel__engine-option-badge"
              aria-hidden="true"
            >
              <img
                class="search-panel__engine-icon"
                :src="engine.iconUrl"
                alt=""
                loading="lazy"
                decoding="async"
              >
            </span>
            <span class="search-panel__engine-option-label">{{ engine.label[locale] }}</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.search-panel {
  display: grid;
  justify-items: center;
  width: 100%;
}

.search-panel__title {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

.search-panel__shell {
  position: relative;
  width: min(100%, 652px);
}

.search-panel__form {
  width: 100%;
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 84px;
  align-items: center;
  border: 1px solid color-mix(in srgb, var(--homepage-border) 78%, transparent);
  border-radius: 9px;
  background: var(--homepage-surface);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.search-panel__engine-trigger,
.search-panel__input,
.search-panel__submit {
  min-height: 49px;
  border: 0;
  font: inherit;
}

.search-panel__engine-trigger {
  display: grid;
  place-items: center;
  width: 100%;
  padding: 0;
  background: transparent;
  color: var(--homepage-text);
  cursor: pointer;
}

.search-panel__engine-badge,
.search-panel__engine-option-badge {
  display: grid;
  place-items: center;
  flex: none;
}

.search-panel__engine-badge {
  width: 1.56rem;
  height: 1.56rem;
}

.search-panel__engine-option-badge {
  width: 1.24rem;
  height: 1.24rem;
}

.search-panel__engine-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.search-panel__query-field {
  display: flex;
  align-items: center;
  min-width: 0;
  border-left: 1px solid color-mix(in srgb, var(--homepage-border) 70%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--homepage-border) 70%, transparent);
}

.search-panel__input {
  width: 100%;
  padding: 0 1.08rem;
  background: transparent;
  color: var(--homepage-heading);
  font-size: 1.04rem;
}

.search-panel__input::placeholder {
  color: var(--homepage-muted);
}

.search-panel__submit {
  background: transparent;
  color: var(--homepage-accent);
  font-size: 0.98rem;
  font-weight: 900;
  letter-spacing: 0.02em;
  cursor: pointer;
}

.search-panel__submit:hover,
.search-panel__engine-trigger:hover {
  background: var(--homepage-accent-soft);
}

.search-panel__form:focus-within {
  border-color: color-mix(in srgb, var(--homepage-border-strong) 82%, transparent);
}

.search-panel__submit:focus-visible,
.search-panel__engine-trigger:focus-visible,
.search-panel__input:focus-visible,
.search-panel__engine-option:focus-visible {
  outline: none;
}

.search-panel__engine-menu {
  position: absolute;
  top: calc(100% + 0.42rem);
  left: 0;
  z-index: 12;
  width: 100%;
  display: grid;
  gap: 0.58rem;
  padding: 0.8rem 0.82rem 0.84rem;
  border: 1px solid color-mix(in srgb, var(--homepage-border) 38%, transparent);
  border-radius: 11px;
  background: color-mix(in srgb, var(--homepage-surface) 96%, var(--homepage-surface-soft));
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.08);
}

.search-panel__engine-menu-title {
  margin: 0;
  color: var(--homepage-muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.search-panel__engine-grid {
  display: grid;
  gap: 0.46rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.search-panel__engine-option {
  display: grid;
  grid-template-columns: 1.24rem minmax(0, 1fr);
  align-items: center;
  gap: 0.46rem;
  min-height: 2.28rem;
  padding: 0.4rem 0.48rem;
  border: 1px solid transparent;
  border-radius: 5px;
  background: color-mix(in srgb, var(--homepage-surface-soft) 82%, var(--homepage-surface));
  color: var(--homepage-text);
  text-align: left;
  font: inherit;
  font-size: 0.8rem;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.search-panel__engine-option-label {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.search-panel__engine-option:hover,
.search-panel__engine-option:focus-visible,
.search-panel__engine-option--active {
  border-color: color-mix(in srgb, var(--homepage-border-strong) 34%, transparent);
  background: color-mix(in srgb, var(--homepage-accent-soft) 72%, var(--homepage-surface));
}

.search-panel__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

@media (max-width: 720px) {
  .search-panel {
    width: 100%;
    margin-inline: auto;
  }

  .search-panel__shell {
    width: 100%;
    max-width: none;
  }

  .search-panel__form {
    width: 100%;
    grid-template-columns: 48px minmax(0, 1fr) 72px;
  }

  .search-panel__engine-trigger,
  .search-panel__input,
  .search-panel__submit {
    min-height: 45px;
  }

  .search-panel__engine-menu {
    position: static;
    margin-top: 0.4rem;
  }

  .search-panel__engine-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .search-panel__form {
    grid-template-columns: 44px minmax(0, 1fr) 64px;
  }

  .search-panel__input {
    font-size: 0.98rem;
    padding-inline: 0.88rem;
  }

  .search-panel__engine-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
