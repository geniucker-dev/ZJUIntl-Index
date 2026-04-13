<script setup lang="ts">
import type { SupportedLocale, UtilityControlModel } from './types'

const props = defineProps<{
  controls: UtilityControlModel[]
  locale: SupportedLocale
}>()

const emit = defineEmits<{
  openAbout: []
  toggleLocale: []
  toggleTheme: []
}>()

function localize(value?: { zh: string; en: string }) {
  return value ? value[props.locale] : ''
}

function handleActivate(control: UtilityControlModel) {
  if (control.kind === 'about') emit('openAbout')
  if (control.kind === 'localeToggle') emit('toggleLocale')
  if (control.kind === 'themeToggle') emit('toggleTheme')
}
</script>

<template>
  <nav
    class="utility-controls"
    aria-label="Homepage utilities"
  >
    <button
      v-for="control in controls"
      :key="control.id"
      type="button"
      class="utility-controls__button"
      :class="`utility-controls__button--${control.kind}`"
      :data-kind="control.kind"
      :aria-label="localize(control.ariaLabel) || localize(control.label)"
      :role="control.kind === 'themeToggle' ? 'switch' : undefined"
      :aria-checked="control.kind === 'themeToggle' ? String(Boolean(control.active)) : undefined"
      @click="handleActivate(control)"
    >
      <template v-if="control.kind === 'about'">
        <span class="utility-controls__text">{{ localize(control.label) }}</span>
      </template>

      <template v-else-if="control.kind === 'localeToggle'">
        <svg
          class="utility-controls__icon"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path
            d="M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.4"
          />
          <path
            d="M3.8 10h12.4M10 3.3c1.6 1.6 2.5 4 2.5 6.7c0 2.7-.9 5.1-2.5 6.7M10 3.3c-1.6 1.6-2.5 4-2.5 6.7c0 2.7.9 5.1 2.5 6.7"
            fill="none"
            stroke="currentColor"
            stroke-width="1.15"
            stroke-linecap="round"
          />
        </svg>
        <span class="utility-controls__badge">{{ localize(control.label) }}</span>
      </template>

      <template v-else>
        <span
          class="utility-controls__theme-switch"
          :class="{ 'utility-controls__theme-switch--dark': control.active }"
          aria-hidden="true"
        >
          <span class="utility-controls__theme-thumb">
            <svg
              v-if="control.active"
              class="utility-controls__theme-thumb-icon"
              viewBox="0 0 20 20"
            >
              <path
                d="M13 2.8a6.8 6.8 0 1 0 4.1 11.9A7.2 7.2 0 1 1 13 2.8Z"
                fill="currentColor"
              />
            </svg>
            <svg
              v-else
              class="utility-controls__theme-thumb-icon"
              viewBox="0 0 20 20"
            >
              <circle
                cx="10"
                cy="10"
                r="3.1"
                fill="currentColor"
              />
              <path
                d="M10 1.8v2.2M10 16v2.2M18.2 10H16M4 10H1.8M15.9 4.1l-1.6 1.6M5.7 14.3l-1.6 1.6M15.9 15.9l-1.6-1.6M5.7 5.7L4.1 4.1"
                fill="none"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
              />
            </svg>
          </span>
        </span>
      </template>
    </button>
  </nav>
</template>

<style scoped>
.utility-controls {
  --utility-pill-icon-size: 1.18rem;
  --utility-pill-gap: 0.24rem;
  --utility-pill-padding-x: 0.34rem;
  --utility-pill-label-width: 1.72rem;
  --utility-control-height: 2rem;
  --utility-pill-width: calc(
    (var(--utility-pill-padding-x) * 2) +
    var(--utility-pill-icon-size) +
    var(--utility-pill-gap) +
    var(--utility-pill-label-width)
  );
  --utility-theme-height: 1.9rem;
  --utility-theme-thumb-size: 1.48rem;
  --utility-theme-gap: 0.16rem;
  --utility-theme-width: calc(
    (var(--utility-theme-thumb-size) * 2) +
    (var(--utility-theme-gap) * 2)
  );
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.38rem;
  justify-content: flex-end;
  align-items: center;
}

.utility-controls__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.28rem;
  min-height: var(--utility-control-height);
  border: 1px solid transparent;
  background: transparent;
  color: var(--homepage-muted);
  padding: 0.24rem 0.62rem;
  font: inherit;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
}

.utility-controls__button:hover,
.utility-controls__button:focus-visible {
  outline: none;
  color: var(--homepage-heading);
}

.utility-controls__button--about {
  padding-inline: 0.24rem 0.3rem;
}

.utility-controls__button--about .utility-controls__text {
  font-size: 0.92rem;
  font-weight: 500;
  line-height: 1;
}

.utility-controls__button--localeToggle,
.utility-controls__button--themeToggle {
  border-color: color-mix(in srgb, var(--homepage-border) 72%, transparent);
  border-radius: 999px;
  min-width: 2.6rem;
  background: var(--homepage-surface);
}

.utility-controls__button--localeToggle {
  flex: 0 0 var(--utility-pill-width);
  width: var(--utility-pill-width);
  justify-content: center;
  gap: var(--utility-pill-gap);
  padding-inline: var(--utility-pill-padding-x);
}

.utility-controls__button--themeToggle {
  flex: 0 0 var(--utility-theme-width);
  width: var(--utility-theme-width);
  padding: 0;
  border-color: transparent;
  background: transparent;
}

.utility-controls__icon {
  width: var(--utility-pill-icon-size);
  height: var(--utility-pill-icon-size);
  display: block;
}

.utility-controls__badge {
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  width: var(--utility-pill-label-width);
  white-space: nowrap;
  line-height: 1;
  text-align: center;
}

.utility-controls__theme-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: var(--utility-theme-width);
  height: var(--utility-theme-height);
  border-radius: 999px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--homepage-surface-soft) 92%, #ffffff 8%), color-mix(in srgb, var(--homepage-surface) 90%, #dfe8ff 10%));
  border: 1px solid color-mix(in srgb, var(--homepage-border-strong) 82%, transparent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.62),
    0 3px 10px rgba(35, 35, 35, 0.08);
  color: color-mix(in srgb, var(--homepage-muted) 84%, #67758d 16%);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    color 0.2s ease;
}

.utility-controls__theme-switch--dark {
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--homepage-accent-soft) 82%, #233a66 18%), color-mix(in srgb, var(--homepage-surface) 84%, #0f172a 16%));
  border-color: color-mix(in srgb, var(--homepage-accent) 30%, var(--homepage-border) 70%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 4px 12px rgba(9, 14, 24, 0.26);
}

.utility-controls__theme-thumb {
  position: absolute;
  top: 50%;
  left: var(--utility-theme-gap);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--utility-theme-thumb-size);
  height: var(--utility-theme-thumb-size);
  border-radius: 999px;
  background: color-mix(in srgb, var(--homepage-topbar) 88%, #ffffff 12%);
  color: color-mix(in srgb, var(--homepage-accent) 30%, var(--homepage-heading) 70%);
  box-shadow:
    0 6px 14px rgba(31, 37, 51, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.72);
  transform: translateY(-50%);
  transition:
    left 0.22s ease,
    background-color 0.22s ease,
    color 0.22s ease,
    box-shadow 0.22s ease;
}

.utility-controls__theme-switch--dark .utility-controls__theme-thumb {
  left: calc(100% - var(--utility-theme-gap) - var(--utility-theme-thumb-size));
  background: color-mix(in srgb, var(--homepage-surface) 88%, #20283a 12%);
  color: #f4f6ff;
  box-shadow:
    0 8px 18px rgba(2, 6, 23, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.utility-controls__theme-thumb-icon {
  width: 0.94rem;
  height: 0.94rem;
  display: block;
}

.utility-controls__button--themeToggle:hover .utility-controls__theme-switch,
.utility-controls__button--themeToggle:focus-visible .utility-controls__theme-switch {
  border-color: color-mix(in srgb, var(--homepage-accent) 32%, var(--homepage-border-strong) 68%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.62),
    0 6px 16px rgba(35, 35, 35, 0.12);
}

.utility-controls__button--themeToggle:hover .utility-controls__theme-thumb,
.utility-controls__button--themeToggle:focus-visible .utility-controls__theme-thumb {
  color: var(--homepage-heading);
}

@media (max-width: 720px) {
  .utility-controls {
    --utility-pill-icon-size: 0.96rem;
    --utility-pill-gap: 0.18rem;
    --utility-pill-padding-x: 0.24rem;
    --utility-pill-label-width: 1.56rem;
    --utility-control-height: 1.84rem;
    --utility-theme-height: 1.72rem;
    --utility-theme-thumb-size: 1.34rem;
    --utility-theme-gap: 0.14rem;
    position: static;
    transform: none;
    flex-wrap: nowrap;
    gap: 0.12rem;
    flex: none;
    min-width: max-content;
  }

  .utility-controls__button {
    min-height: var(--utility-control-height);
    padding: 0.14rem 0.34rem;
  }

  .utility-controls__button--about {
    padding-inline: 0.16rem 0.2rem;
  }

  .utility-controls__button--about .utility-controls__text {
    font-size: 0.8rem;
  }

  .utility-controls__button--localeToggle,
  .utility-controls__button--themeToggle {
    min-width: 2rem;
  }

  .utility-controls__button--localeToggle {
    padding-inline: var(--utility-pill-padding-x);
  }

  .utility-controls__button--themeToggle {
    padding: 0;
  }

  .utility-controls__badge {
    font-size: 0.66rem;
  }

  .utility-controls__theme-switch {
    width: var(--utility-theme-width);
    height: var(--utility-theme-height);
  }

  .utility-controls__theme-thumb {
    width: var(--utility-theme-thumb-size);
    height: var(--utility-theme-thumb-size);
  }

  .utility-controls__theme-thumb-icon {
    width: 0.82rem;
    height: 0.82rem;
  }
}
</style>
