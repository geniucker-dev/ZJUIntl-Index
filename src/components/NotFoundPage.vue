<script setup lang="ts">
import type { Locale, Theme } from '../types'

defineProps<{
  locale: Locale
  theme: Theme
}>()

const emit = defineEmits<{
  toggleLocale: []
  toggleTheme: []
}>()

function getLocaleToggleLabel(locale: Locale) {
  return locale === 'en' ? '中文' : 'EN'
}

function getThemeToggleLabel(locale: Locale, theme: Theme) {
  if (locale === 'zh') {
    return theme === 'dark' ? '浅色' : '深色'
  }

  return theme === 'dark' ? 'Light' : 'Dark'
}
</script>

<template>
  <div
    class="not-found-page"
    :data-theme="theme"
  >
    <header class="not-found-page__topbar">
      <div class="not-found-page__topbar-inner">
        <div class="not-found-page__brand">
          <svg
            class="not-found-page__brand-mark"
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

          <p class="not-found-page__brand-title">
            ZJUIntl Index
          </p>
        </div>

        <nav
          class="not-found-page__controls"
          :aria-label="locale === 'zh' ? '页面设置' : 'Page settings'"
        >
          <button
            type="button"
            class="not-found-page__control not-found-page__control--locale"
            :aria-label="locale === 'zh' ? '切换显示语言' : 'Switch display language'"
            @click="emit('toggleLocale')"
          >
            {{ getLocaleToggleLabel(locale) }}
          </button>
          <button
            type="button"
            class="not-found-page__control not-found-page__control--theme"
            :aria-label="locale === 'zh' ? '切换亮色或暗色主题' : 'Toggle light or dark theme'"
            @click="emit('toggleTheme')"
          >
            {{ getThemeToggleLabel(locale, theme) }}
          </button>
        </nav>
      </div>
    </header>

    <main
      class="not-found-page__content"
      aria-labelledby="not-found-title"
    >
      <section class="not-found-page__card">
        <p class="not-found-page__eyebrow">
          {{ locale === 'zh' ? '页面未找到' : 'Page not found' }}
        </p>
        <h1
          id="not-found-title"
          class="not-found-page__title"
        >
          404
        </h1>
        <p class="not-found-page__lead">
          {{ locale === 'zh' ? '你访问的地址不存在，或已经被移动。' : 'The page you requested does not exist or may have moved.' }}
        </p>
        <p class="not-found-page__hint">
          {{ locale === 'zh' ? '请检查地址是否正确。' : 'Please check the address and try again.' }}
        </p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.not-found-page {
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

  min-height: 100vh;
  color: var(--homepage-text);
  background: var(--homepage-page);
}

.not-found-page[data-theme='dark'] {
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

:global(body:has(.not-found-page[data-theme='dark'])) {
  background: #111111;
}

.not-found-page__topbar-inner,
.not-found-page__content {
  width: var(--homepage-shell-width);
  margin: 0 auto;
}

.not-found-page__topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--homepage-topbar);
  border-bottom: 1px solid var(--homepage-border-strong);
}

.not-found-page__topbar-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.68rem 0 0.72rem;
}

.not-found-page__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.58rem;
  min-width: 0;
}

.not-found-page__brand-mark {
  width: 1.45rem;
  height: 1.45rem;
  flex: none;
}

.not-found-page__brand-title,
.not-found-page__eyebrow,
.not-found-page__title,
.not-found-page__lead,
.not-found-page__hint {
  margin: 0;
}

.not-found-page__brand-title {
  color: var(--homepage-heading);
  font-size: 1.1rem;
  line-height: 1;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.not-found-page__controls {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.38rem;
}

.not-found-page__control {
  min-height: 2rem;
  padding: 0.24rem 0.72rem;
  border: 1px solid color-mix(in srgb, var(--homepage-border) 72%, transparent);
  border-radius: 999px;
  background: var(--homepage-surface);
  color: var(--homepage-muted);
  font: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
}

.not-found-page__control:hover,
.not-found-page__control:focus-visible {
  outline: none;
  color: var(--homepage-heading);
  border-color: color-mix(in srgb, var(--homepage-border-strong) 78%, transparent);
  background: color-mix(in srgb, var(--homepage-accent-soft) 58%, var(--homepage-surface));
}

.not-found-page__content {
  display: grid;
  place-items: center;
  padding-top: 3.75rem;
  padding-bottom: 2.75rem;
}

.not-found-page__card {
  width: min(100%, 38rem);
  display: grid;
  gap: 0.7rem;
  padding: 1.35rem 1.4rem 1.5rem;
  border: 1px solid color-mix(in srgb, var(--homepage-border) 78%, transparent);
  border-radius: 12px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--homepage-accent-soft) 34%, var(--homepage-surface) 66%), var(--homepage-surface) 34%);
  box-shadow: var(--homepage-shadow);
}

.not-found-page__eyebrow {
  color: var(--homepage-accent);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.not-found-page__title {
  color: var(--homepage-heading);
  font-size: clamp(2.75rem, 7vw, 4.4rem);
  line-height: 0.95;
  font-weight: 500;
  letter-spacing: -0.05em;
}

.not-found-page__lead {
  max-width: 28rem;
  color: var(--homepage-heading);
  font-size: 0.98rem;
  line-height: 1.6;
}

.not-found-page__hint {
  color: var(--homepage-muted);
  font-size: 0.84rem;
  line-height: 1.55;
}

@media (max-width: 900px) {
  .not-found-page {
    --homepage-shell-width: min(100% - 1rem, 1140px);
  }

  .not-found-page__content {
    padding-top: 3.25rem;
  }
}

@media (max-width: 720px) {
  .not-found-page {
    --homepage-shell-width: calc(100% - 1rem);
  }

  .not-found-page__topbar-inner {
    display: grid;
    justify-items: center;
  }

  .not-found-page__brand {
    justify-self: center;
  }

  .not-found-page__controls {
    justify-content: center;
  }

  .not-found-page__content {
    padding-top: 2.8rem;
  }

  .not-found-page__card {
    padding: 1.15rem 1rem 1.25rem;
  }
}

@media (max-width: 520px) {
  .not-found-page__content {
    padding-top: 2.3rem;
  }

  .not-found-page__brand-title {
    font-size: 1rem;
  }

  .not-found-page__lead {
    font-size: 0.92rem;
  }
}
</style>
