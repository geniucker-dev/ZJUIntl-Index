<script setup lang="ts">
import { computed } from 'vue'
import type { LinkModel, SupportedLocale } from './types'

const props = defineProps<{
  link: LinkModel
  locale: SupportedLocale
}>()

const helpId = computed(() => `link-help-${props.link.id}`)
const localizedHelp = computed(() => props.link.helpText?.[props.locale] ?? '')
</script>

<template>
  <article class="link-card">
    <a
      class="link-card__anchor"
      :lang="locale"
      :href="link.url"
      target="_blank"
      rel="noreferrer"
      :title="localizedHelp || undefined"
      :aria-describedby="localizedHelp ? helpId : undefined"
    >
      <span class="link-card__label">{{ link.label[locale] }}</span>
      <span
        v-if="localizedHelp"
        :id="helpId"
        class="link-card__tooltip"
        role="tooltip"
      >
        {{ localizedHelp }}
      </span>
    </a>
  </article>
</template>

<style scoped>
.link-card {
  min-width: 0;
  position: relative;
}

.link-card__anchor {
  display: grid;
  place-items: center;
  min-height: 100%;
  padding: 0.42rem 0.46rem;
  min-width: 0;
  border-radius: 3px;
  border: 1px solid color-mix(in srgb, var(--homepage-border) 72%, transparent);
  background: var(--homepage-surface);
  color: var(--homepage-text);
  text-align: center;
  text-decoration: none;
  line-height: 1.18;
  font-size: 0.84rem;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.link-card__label {
  display: -webkit-box;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-weight: 500;
}

.link-card__anchor:hover,
.link-card__anchor:focus-visible {
  outline: none;
  border-color: color-mix(in srgb, var(--homepage-border-strong) 78%, transparent);
  background: color-mix(in srgb, var(--homepage-accent-soft) 58%, var(--homepage-surface));
}

.link-card__tooltip {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 0.5rem);
  transform: translateX(-50%);
  width: max-content;
  max-width: min(18rem, 80vw);
  padding: 0.46rem 0.64rem;
  border-radius: 0.65rem;
  background: var(--homepage-surface);
  color: var(--homepage-text);
  border: 1px solid var(--homepage-border);
  box-shadow: var(--homepage-shadow);
  font-size: 0.72rem;
  line-height: 1.45;
  text-align: left;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
  z-index: 20;
}

.link-card__anchor:hover .link-card__tooltip,
.link-card__anchor:focus-visible .link-card__tooltip {
  opacity: 1;
}

@media (max-width: 720px) {
  .link-card__tooltip {
    display: none;
  }
}
</style>
