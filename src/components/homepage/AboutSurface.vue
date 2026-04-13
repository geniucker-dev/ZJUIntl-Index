<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { AboutModel, SupportedLocale } from './types'

const props = defineProps<{
  about: AboutModel
  locale: SupportedLocale
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const panelRef = ref<HTMLElement | null>(null)
let lastFocusedElement: HTMLElement | null = null

function focusableElements() {
  if (!panelRef.value) {
    return []
  }

  return Array.from(
    panelRef.value.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  )
}

function onKeydown(event: KeyboardEvent) {
  if (!props.open) {
    return
  }

  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }

  if (event.key !== 'Tab') {
    return
  }

  const focusable = focusableElements()
  if (!focusable.length) {
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement as HTMLElement | null

  if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(
  () => props.open,
  async (value) => {
    if (typeof document === 'undefined') {
      return
    }

    if (value) {
      lastFocusedElement = document.activeElement as HTMLElement | null
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      focusableElements()[0]?.focus()
    } else {
      document.removeEventListener('keydown', onKeydown)
      lastFocusedElement?.focus()
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <div
    v-if="open"
    class="about-surface"
    @click.self="emit('close')"
  >
    <section
      ref="panelRef"
      class="about-surface__panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-surface-title"
    >
      <header class="about-surface__header">
        <div class="about-surface__heading">
          <p class="about-surface__eyebrow">
            {{ locale === 'zh' ? '关于与反馈' : 'About & feedback' }}
          </p>
          <h2
            id="about-surface-title"
            class="about-surface__title"
          >
            {{ about.title[locale] }}
          </h2>
        </div>
        <button
          class="about-surface__close"
          type="button"
          @click="emit('close')"
        >
          {{ locale === 'zh' ? '关闭' : 'Close' }}
        </button>
      </header>

      <p
        v-for="(paragraph, index) in about.body"
        :key="index"
        class="about-surface__body"
      >
        {{ paragraph[locale] }}
      </p>
      <p
        v-if="about.feedback"
        class="about-surface__feedback"
      >
        {{ about.feedback[locale] }}
      </p>

      <ul
        v-if="about.supportingLinks?.length"
        class="about-surface__links"
      >
        <li
          v-for="item in about.supportingLinks"
          :key="item.id"
        >
          <a
            :href="item.url"
            target="_blank"
            rel="noreferrer"
          >{{ item.label[locale] }}</a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.about-surface {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.2);
}

.about-surface__panel {
  width: min(100%, 33rem);
  display: grid;
  gap: 0.72rem;
  padding: 0.92rem 1rem;
  border: 1px solid var(--homepage-border);
  border-radius: 8px;
  background: var(--homepage-surface);
  color: var(--homepage-text);
  box-shadow: var(--homepage-shadow);
}

.about-surface__header {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 1rem;
}

.about-surface__heading {
  display: grid;
  gap: 0.14rem;
}

.about-surface__eyebrow,
.about-surface__title,
.about-surface__body,
.about-surface__feedback {
  margin: 0;
}

.about-surface__eyebrow {
  color: var(--homepage-muted);
  font-size: 0.76rem;
  font-weight: 600;
}

.about-surface__title {
  color: var(--homepage-heading);
  font-size: 1rem;
}

.about-surface__body,
.about-surface__feedback {
  line-height: 1.56;
  font-size: 0.88rem;
}

.about-surface__close {
  border: 1px solid var(--homepage-border);
  border-radius: 999px;
  background: transparent;
  color: var(--homepage-text);
  font: inherit;
  font-size: 0.8rem;
  padding: 0.24rem 0.62rem;
  cursor: pointer;
}

.about-surface__links {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding-left: 1.1rem;
}

.about-surface__links a {
  color: var(--homepage-accent);
}
</style>
