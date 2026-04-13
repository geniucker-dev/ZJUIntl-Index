<script setup lang="ts">
import { ref } from 'vue'
import AboutSurface from './AboutSurface.vue'
import SearchPanel from './SearchPanel.vue'
import SectionGrid from './SectionGrid.vue'
import UtilityControls from './UtilityControls.vue'
import type { HomepageViewModel } from './types'

defineProps<{
  model: HomepageViewModel
}>()

const emit = defineEmits<{
  openAbout: []
  closeAbout: []
  toggleLocale: []
  toggleTheme: []
  updateQuery: [value: string]
  updateEngine: [engineId: string]
  submitSearch: []
}>()

const searchPanelRef = ref<InstanceType<typeof SearchPanel> | null>(null)

defineExpose({
  focusInput() {
    searchPanelRef.value?.focusInput()
  }
})
</script>

<template>
  <div
    class="homepage-layout"
    :data-theme="model.theme"
  >
    <header class="homepage-layout__topbar">
      <div class="homepage-layout__topbar-inner">
        <div class="homepage-layout__brand">
          <svg
            class="homepage-layout__brand-mark"
            viewBox="0 0 28 28"
            aria-hidden="true"
          >
            <rect
              x="3"
              y="3"
              width="22"
              height="22"
              rx="7"
              fill="#2f6fed"
            />
            <path
              d="M9 18.2V9.8h1.9l3.1 4.2l3.1-4.2H19v8.4h-1.9V12.8l-2.8 3.7h-.6l-2.8-3.7v5.4H9Z"
              fill="#ffffff"
            />
            <path
              d="M8 21.4h12"
              stroke="#8fd3ff"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
          <div class="homepage-layout__brand-copy">
            <h1 class="homepage-layout__title">
              {{ model.branding.title[model.locale] }}
            </h1>
            <p
              v-if="model.branding.subtitle"
              class="homepage-layout__subtitle"
            >
              {{ model.branding.subtitle[model.locale] }}
            </p>
          </div>
        </div>

        <UtilityControls
          :controls="model.utilityControls"
          :locale="model.locale"
          @open-about="emit('openAbout')"
          @toggle-locale="emit('toggleLocale')"
          @toggle-theme="emit('toggleTheme')"
        />
      </div>
    </header>

    <main class="homepage-layout__content">
      <section class="homepage-layout__hero">
        <SearchPanel
          ref="searchPanelRef"
          :model="model.search"
          :locale="model.locale"
          @update-query="emit('updateQuery', $event)"
          @update-engine="emit('updateEngine', $event)"
          @submit-search="emit('submitSearch')"
        />

        <div
          v-if="model.branding.spotlights?.length"
          class="homepage-layout__spotlights"
        >
          <a
            v-for="item in model.branding.spotlights"
            :key="item.id"
            class="homepage-layout__spotlight"
            :href="item.url"
            target="_blank"
            rel="noreferrer"
          >
            {{ item.label[model.locale] }}
          </a>
        </div>
      </section>

      <SectionGrid
        :sections="model.sections"
        :locale="model.locale"
      />
    </main>

    <footer
      v-if="model.footerText"
      class="homepage-layout__footer homepage-layout__footer--sr-only"
    >
      {{ model.footerText[model.locale] }}
    </footer>

    <AboutSurface
      :about="model.about"
      :locale="model.locale"
      :open="model.isAboutOpen"
      @close="emit('closeAbout')"
    />
  </div>
</template>

<style scoped>
:global(html) {
  scrollbar-gutter: stable;
  overflow-x: hidden;
}

:global(body) {
  margin: 0;
  min-width: 320px;
  overflow-x: hidden;
  color: #333;
  font-family: 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', Arial, sans-serif;
  background: #f5f5f5;
}

:global(*) {
  box-sizing: border-box;
}

.homepage-layout {
  --homepage-page: #f5f5f5;
  --homepage-topbar: #ffffff;
  --homepage-surface: #ffffff;
  --homepage-surface-soft: #f7f7f7;
  --homepage-border: #ededed;
  --homepage-border-strong: #dfdfdf;
  --homepage-text: #666666;
  --homepage-heading: #5d5d5d;
  --homepage-muted: #909090;
  --homepage-accent: #5d9df6;
  --homepage-accent-soft: #f4f7ff;
  --homepage-shadow: 0 10px 26px rgba(50, 50, 50, 0.06);
  --homepage-shell-width: min(100% - 2rem, 1160px);
  --homepage-content-top: 3.75rem;
  --homepage-content-gap: 1.55rem;
  --homepage-spotlight-indent: 3.35rem;

  min-height: 100vh;
  padding: 0 0 2.75rem;
  color: var(--homepage-text);
  background: var(--homepage-page);
}

.homepage-layout[data-theme='dark'] {
  --homepage-page: #111111;
  --homepage-topbar: #171717;
  --homepage-surface: #151515;
  --homepage-surface-soft: #181818;
  --homepage-border: #262626;
  --homepage-border-strong: #2f2f2f;
  --homepage-text: #d1d1d1;
  --homepage-heading: #f2f2f2;
  --homepage-muted: #9d9d9d;
  --homepage-accent: #8eb4ff;
  --homepage-accent-soft: #1d2433;
  --homepage-shadow: 0 16px 32px rgba(0, 0, 0, 0.34);
}

:global(body:has(.homepage-layout[data-theme='dark'])) {
  background: #111111;
}

.homepage-layout__content,
.homepage-layout__footer,
.homepage-layout__topbar-inner {
  width: var(--homepage-shell-width);
  margin: 0 auto;
}

.homepage-layout__topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--homepage-topbar);
  border-bottom: 1px solid var(--homepage-border-strong);
}

.homepage-layout__topbar-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.68rem 0 0.72rem;
}

.homepage-layout__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.58rem;
  min-width: 0;
}

.homepage-layout__brand-copy {
  display: grid;
  min-width: 0;
}

.homepage-layout__brand-mark {
  width: 1.45rem;
  height: 1.45rem;
  flex: none;
}

.homepage-layout__title,
.homepage-layout__subtitle,
.homepage-layout__footer,
.homepage-layout__spotlight {
  margin: 0;
}

.homepage-layout__title {
  color: var(--homepage-heading);
  font-size: 2rem;
  line-height: 1;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.homepage-layout__subtitle {
  display: none;
}

.homepage-layout__content {
  display: grid;
  gap: var(--homepage-content-gap);
  padding-top: var(--homepage-content-top);
}

.homepage-layout__hero {
  display: grid;
  justify-items: center;
  gap: 0.24rem;
  width: 100%;
}

.homepage-layout__spotlights {
  width: min(100%, 668px);
  padding-left: var(--homepage-spotlight-indent);
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 0.38rem;
  margin-top: 0.06rem;
  margin-bottom: 0.82rem;
}

.homepage-layout__spotlight {
  display: inline-flex;
  align-items: center;
  color: var(--homepage-muted);
  text-decoration: none;
  font-size: 0.78rem;
  font-weight: 500;
}

.homepage-layout__spotlight:hover,
.homepage-layout__spotlight:focus-visible {
  outline: none;
  color: var(--homepage-heading);
}

.homepage-layout__footer {
  color: var(--homepage-muted);
}

.homepage-layout__footer--sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 900px) {
  .homepage-layout {
    --homepage-shell-width: min(100% - 1rem, 1140px);
    --homepage-content-top: 3.25rem;
    --homepage-content-gap: 1.35rem;
  }

  .homepage-layout__title {
    font-size: 1.7rem;
  }
}

@media (max-width: 720px) {
  .homepage-layout {
    --homepage-shell-width: calc(100% - 1rem);
    --homepage-content-top: 2.8rem;
    --homepage-spotlight-indent: 3.45rem;
  }

  .homepage-layout__topbar-inner {
    position: relative;
    display: grid;
    justify-items: center;
    min-height: 2.5rem;
  }

  .homepage-layout__brand {
    justify-self: center;
    max-width: calc(100% - 9rem);
  }

  .homepage-layout :deep(.utility-controls) {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
  }

  .homepage-layout__spotlights {
    width: 100%;
    justify-content: flex-start;
    margin-bottom: 0.45rem;
  }

  .homepage-layout__title {
    font-size: 1.6rem;
  }
}

@media (max-width: 520px) {
  .homepage-layout {
    --homepage-content-top: 3rem;
    --homepage-spotlight-indent: 0.8rem;
  }

  .homepage-layout__brand {
    max-width: calc(100% - 8.25rem);
  }

  .homepage-layout__title {
    font-size: 1.45rem;
  }
}
</style>
