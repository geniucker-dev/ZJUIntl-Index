<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useRdPage } from '../../composables/useRdPage'

const rd = reactive(useRdPage())

const overallBadgeClass = computed(() => `rd-page__badge rd-page__badge--${rd.detection.overallStatus.tone}`)

function statusClass(tone: 'idle' | 'loading' | 'success' | 'fail' | 'info') {
  return `rd-page__status rd-page__status--${tone}`
}
</script>

<template>
  <div class="rd-page">
    <div class="rd-page__shell">
      <header class="rd-page__hero">
        <div>
          <p class="rd-page__eyebrow">
            /rd
          </p>
          <h1 class="rd-page__title">
            {{ rd.t(rd.labels.title) }}
          </h1>
          <p class="rd-page__subtitle">
            {{ rd.t(rd.labels.subtitle) }}
          </p>
        </div>

        <div class="rd-page__meta-card">
          <dl class="rd-page__meta-list">
            <div>
              <dt>{{ rd.t(rd.labels.currentPath) }}</dt>
              <dd>{{ rd.query.path }}</dd>
            </div>
            <div>
              <dt>{{ rd.t(rd.labels.mode) }}</dt>
              <dd>
                {{ rd.modeText }}
                <span
                  v-if="rd.recommendationText"
                  :class="overallBadgeClass"
                >
                  {{ rd.recommendationText }}
                </span>
              </dd>
            </div>
          </dl>
          <p
            v-if="rd.pathWarning"
            class="rd-page__warning"
          >
            {{ rd.pathWarning }}
          </p>
        </div>
      </header>

      <section
        v-if="rd.processingError"
        class="rd-page__card rd-page__card--error"
      >
        <h2>{{ rd.t(rd.labels.targetUrl) }}</h2>
        <p>{{ rd.t(rd.labels.urlError) }}</p>
        <p class="rd-page__code">
          {{ rd.query.normalizedUrl || rd.t(rd.labels.noUrl) }}
        </p>
      </section>

      <section
        v-else
        class="rd-page__grid"
      >
        <article
          v-if="rd.hasTargetSection"
          class="rd-page__card"
        >
          <div class="rd-page__card-header">
            <h2>{{ rd.t(rd.labels.targetUrl) }}</h2>
            <button
              class="rd-page__copy"
              type="button"
              @click="rd.copyUrl('target')"
            >
              {{ rd.copiedField === 'target' ? rd.t(rd.labels.copied) : rd.t(rd.labels.copy) }}
            </button>
          </div>
          <p class="rd-page__code">
            {{ rd.targetUrl }}
          </p>
        </article>

        <article
          v-if="rd.hasProcessedSection"
          class="rd-page__card"
        >
          <div class="rd-page__card-header">
            <h2>{{ rd.t(rd.labels.processedUrl) }}</h2>
            <button
              class="rd-page__copy"
              type="button"
              @click="rd.copyUrl('processed')"
            >
              {{ rd.copiedField === 'processed' ? rd.t(rd.labels.copied) : rd.t(rd.labels.copy) }}
            </button>
          </div>
          <p class="rd-page__code">
            {{ rd.processedUrl }}
          </p>
        </article>
      </section>

      <section class="rd-page__grid">
        <article class="rd-page__card">
          <div class="rd-page__card-header">
            <h2>{{ rd.t(rd.labels.detection) }}</h2>
            <button
              class="rd-page__ghost"
              type="button"
              @click="rd.refreshFromLocation"
            >
              {{ rd.t(rd.labels.retryDetection) }}
            </button>
          </div>

          <div class="rd-page__progress-track">
            <div
              class="rd-page__progress-bar"
              :style="{ width: `${rd.detection.progress}%` }"
            />
          </div>

          <dl class="rd-page__meta-list rd-page__meta-list--stacked">
            <div>
              <dt>{{ rd.t(rd.labels.detectionElapsed) }}</dt>
              <dd>{{ (rd.detection.elapsedMs / 1000).toFixed(1) }}s</dd>
            </div>
            <div>
              <dt>{{ rd.t(rd.labels.detectionFetch) }}</dt>
              <dd :class="statusClass(rd.detection.fetchStatus.tone)">
                {{ rd.detection.fetchStatus.text }}
              </dd>
            </div>
            <div>
              <dt>{{ rd.t(rd.labels.detectionImage) }}</dt>
              <dd :class="statusClass(rd.detection.imageStatus.tone)">
                {{ rd.detection.imageStatus.text }}
              </dd>
            </div>
            <div>
              <dt>{{ rd.t(rd.labels.overallStatus) }}</dt>
              <dd :class="statusClass(rd.detection.overallStatus.tone)">
                {{ rd.detection.overallStatus.text }}
              </dd>
            </div>
          </dl>
        </article>

        <article class="rd-page__card">
          <h2>{{ rd.t(rd.labels.countdown) }}</h2>
          <p
            v-if="rd.countdownSeconds !== null"
            class="rd-page__countdown"
          >
            {{ rd.autoCountdownLabel }} · {{ rd.countdownSeconds }}s
          </p>
          <p
            v-else-if="rd.isAutoJumpCancelled"
            class="rd-page__muted"
          >
            {{ rd.t(rd.labels.cancelAutoJump) }}
          </p>
          <p
            v-else
            class="rd-page__muted"
          >
            {{ rd.query.mode === 3 ? rd.modeText : rd.recommendationText || rd.modeText }}
          </p>

          <button
            v-if="rd.countdownSeconds !== null"
            class="rd-page__ghost"
            type="button"
            @click="rd.cancelAutoJump"
          >
            {{ rd.t(rd.labels.cancelAutoJump) }}
          </button>
        </article>
      </section>

      <section class="rd-page__card">
        <div class="rd-page__card-header">
          <h2>{{ rd.t(rd.labels.manualActions) }}</h2>
          <span class="rd-page__muted">{{ rd.modeText }}</span>
        </div>

        <div class="rd-page__actions">
          <button
            class="rd-page__primary"
            type="button"
            :disabled="!rd.canDirectJump"
            @click="rd.jumpTo(rd.urls.directUrl)"
          >
            {{ rd.t(rd.labels.directAccess) }}
          </button>
          <button
            class="rd-page__primary rd-page__primary--alt"
            type="button"
            :disabled="!rd.canWebVpnJump"
            @click="rd.jumpTo(rd.urls.webvpnUrl)"
          >
            {{ rd.t(rd.labels.webvpnAccess) }}
          </button>
        </div>
      </section>
    </div>

    <div
      v-if="rd.isJumping"
      class="rd-page__overlay"
      role="status"
      aria-live="polite"
    >
      <div class="rd-page__overlay-card">
        <div class="rd-page__spinner" />
        <p>{{ rd.t(rd.labels.jumping) }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
:global(body) {
  margin: 0;
  background: linear-gradient(135deg, #eef3fb 0%, #f8fafc 52%, #eef5ff 100%);
  color: #19324b;
  font-family: 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', Arial, sans-serif;
}

:global(*) {
  box-sizing: border-box;
}

.rd-page {
  min-height: 100vh;
  padding: 2rem 1rem 3rem;
}

.rd-page__shell {
  width: min(100%, 1120px);
  margin: 0 auto;
  display: grid;
  gap: 1rem;
}

.rd-page__hero,
.rd-page__grid {
  display: grid;
  gap: 1rem;
}

.rd-page__hero {
  grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.85fr);
  align-items: start;
}

.rd-page__eyebrow {
  margin: 0 0 0.65rem;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #4d78c8;
}

.rd-page__title {
  margin: 0;
  font-size: clamp(2rem, 5vw, 3.2rem);
  line-height: 1;
  color: #0f2540;
}

.rd-page__subtitle,
.rd-page__muted,
.rd-page__warning {
  margin: 0;
  color: #5f7387;
}

.rd-page__subtitle {
  margin-top: 0.9rem;
  max-width: 64ch;
  font-size: 1rem;
  line-height: 1.65;
}

.rd-page__meta-card,
.rd-page__card {
  border: 1px solid rgba(134, 163, 211, 0.28);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(12px);
  box-shadow: 0 20px 60px rgba(45, 90, 160, 0.1);
}

.rd-page__meta-card,
.rd-page__card {
  padding: 1.15rem 1.2rem;
}

.rd-page__card--error {
  border-color: rgba(220, 38, 38, 0.22);
  background: rgba(255, 245, 245, 0.9);
}

.rd-page__grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.rd-page__card-header,
.rd-page__actions,
.rd-page__meta-list {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.rd-page__card-header,
.rd-page__actions {
  justify-content: space-between;
}

.rd-page__actions {
  justify-content: flex-start;
  flex-wrap: wrap;
}

.rd-page__card h2 {
  margin: 0;
  font-size: 1.02rem;
  color: #0f2540;
}

.rd-page__meta-list {
  margin: 0;
  padding: 0;
  flex-wrap: wrap;
}

.rd-page__meta-list--stacked {
  display: grid;
  margin-top: 1rem;
}

.rd-page__meta-list div {
  display: grid;
  gap: 0.12rem;
}

.rd-page__meta-list dt {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6d84a0;
}

.rd-page__meta-list dd {
  margin: 0;
  color: #18324d;
}

.rd-page__badge,
.rd-page__status,
.rd-page__copy,
.rd-page__ghost,
.rd-page__primary {
  border-radius: 999px;
  font: inherit;
}

.rd-page__badge {
  display: inline-flex;
  align-items: center;
  padding: 0.18rem 0.7rem;
  margin-left: 0.6rem;
  font-size: 0.84rem;
}

.rd-page__badge--success,
.rd-page__status--success {
  color: #166534;
  background: rgba(187, 247, 208, 0.5);
}

.rd-page__badge--fail,
.rd-page__status--fail {
  color: #991b1b;
  background: rgba(254, 202, 202, 0.55);
}

.rd-page__badge--info,
.rd-page__status--info,
.rd-page__status--idle,
.rd-page__status--loading {
  color: #1d4ed8;
  background: rgba(191, 219, 254, 0.55);
}

.rd-page__warning {
  margin-top: 0.7rem;
}

.rd-page__code {
  margin: 0.9rem 0 0;
  padding: 0.9rem 1rem;
  border-radius: 18px;
  background: rgba(239, 246, 255, 0.9);
  color: #0f2540;
  word-break: break-all;
  line-height: 1.6;
}

.rd-page__copy,
.rd-page__ghost,
.rd-page__primary {
  border: 0;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
}

.rd-page__copy,
.rd-page__ghost {
  padding: 0.55rem 0.9rem;
  color: #2a5bb5;
  background: rgba(219, 234, 254, 0.7);
}

.rd-page__primary {
  padding: 0.8rem 1.2rem;
  color: #fff;
  background: linear-gradient(135deg, #2563eb, #4338ca);
  box-shadow: 0 12px 28px rgba(67, 56, 202, 0.24);
}

.rd-page__primary--alt {
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  box-shadow: 0 12px 28px rgba(124, 58, 237, 0.24);
}

.rd-page__copy:hover,
.rd-page__ghost:hover,
.rd-page__primary:hover {
  transform: translateY(-1px);
}

.rd-page__copy:disabled,
.rd-page__ghost:disabled,
.rd-page__primary:disabled {
  cursor: not-allowed;
  opacity: 0.55;
  transform: none;
  box-shadow: none;
}

.rd-page__progress-track {
  margin-top: 0.75rem;
  height: 6px;
  border-radius: 999px;
  background: rgba(191, 219, 254, 0.65);
  overflow: hidden;
}

.rd-page__progress-bar {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #2563eb, #7c3aed);
  transition: width 0.1s linear;
}

.rd-page__countdown {
  margin: 0.8rem 0;
  font-size: clamp(1.5rem, 4vw, 2rem);
  line-height: 1.1;
  color: #0f2540;
}

.rd-page__overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 37, 64, 0.28);
  backdrop-filter: blur(10px);
}

.rd-page__overlay-card {
  min-width: min(100%, 280px);
  padding: 1.4rem 1.6rem;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.92);
  display: grid;
  place-items: center;
  gap: 0.8rem;
  box-shadow: 0 22px 60px rgba(15, 23, 42, 0.22);
}

.rd-page__spinner {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  border: 3px solid rgba(37, 99, 235, 0.18);
  border-top-color: #2563eb;
  animation: rd-page-spin 0.8s linear infinite;
}

@keyframes rd-page-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 900px) {
  .rd-page__hero,
  .rd-page__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .rd-page {
    padding-inline: 0.8rem;
  }

  .rd-page__meta-card,
  .rd-page__card {
    border-radius: 20px;
    padding: 1rem;
  }

  .rd-page__card-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
