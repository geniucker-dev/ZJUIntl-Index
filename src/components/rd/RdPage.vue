<script setup lang="ts">
import { reactive } from 'vue'
import { useRdPage } from '../../composables/useRdPage'

const rd = reactive(useRdPage())

function statusClass(tone: 'idle' | 'loading' | 'success' | 'fail' | 'info') {
  return `rd-page__status rd-page__status--${tone}`
}

function progressClass(completed: boolean, isCampusNetwork: boolean | null) {
  if (!completed || isCampusNetwork === null) {
    return 'rd-page__progress-bar rd-page__progress-bar--active'
  }

  return isCampusNetwork
    ? 'rd-page__progress-bar rd-page__progress-bar--success'
    : 'rd-page__progress-bar rd-page__progress-bar--fail'
}
</script>

<template>
  <div class="rd-page">
    <div class="rd-page__shell">
      <header class="rd-page__hero">
        <h1 class="rd-page__title">
          {{ rd.t(rd.labels.title) }}
        </h1>
        <p class="rd-page__subtitle">
          {{ rd.t(rd.labels.subtitle) }}
        </p>
      </header>

      <main class="rd-page__card">
        <section class="rd-page__mode">
          <div class="rd-page__mode-row">
            <div class="rd-page__mode-text">
              <span class="rd-page__mode-label">
                {{ rd.t(rd.labels.mode) }}
              </span>
              <strong>{{ rd.modeText }}</strong>
            </div>

            <div
              v-if="rd.recommendationText"
              class="rd-page__recommendation"
            >
              {{ rd.recommendationText }}
            </div>
          </div>

          <div
            v-if="rd.countdownSeconds !== null"
            class="rd-page__countdown-bar"
          >
            <span>
              {{ rd.t(rd.labels.countdown) }}: {{ rd.countdownSeconds }}s
            </span>
            <button
              class="rd-page__cancel"
              type="button"
              @click="rd.cancelAutoJump"
            >
              {{ rd.t(rd.labels.cancelAutoJump) }}
            </button>
          </div>
        </section>

        <section
          v-if="rd.processingError"
          class="rd-page__alert rd-page__alert--error"
        >
          {{ rd.t(rd.labels.urlError) }}
        </section>

        <section class="rd-page__actions">
          <button
            class="rd-page__action rd-page__action--webvpn"
            type="button"
            :disabled="!rd.canWebVpnJump"
            @click="rd.jumpTo(rd.urls.webvpnUrl)"
          >
            {{ rd.t(rd.labels.webvpnAccess) }}
          </button>
          <button
            class="rd-page__action rd-page__action--direct"
            type="button"
            :disabled="!rd.canDirectJump"
            @click="rd.jumpTo(rd.urls.directUrl)"
          >
            {{ rd.t(rd.labels.directAccess) }}
          </button>
          <button
            class="rd-page__action rd-page__action--rvpn"
            type="button"
            @click="rd.openRvpn"
          >
            {{ rd.t(rd.labels.rvpnLogin) }}
          </button>
        </section>

        <section class="rd-page__section">
          <div class="rd-page__section-header">
            <h2>{{ rd.t(rd.labels.detection) }}</h2>
            <button
              class="rd-page__secondary"
              type="button"
              @click="rd.refreshFromLocation"
            >
              {{ rd.t(rd.labels.retryDetection) }}
            </button>
          </div>

          <div
            class="rd-page__detection-details"
            :class="{ 'rd-page__detection-details--collapsed': rd.areDetectionDetailsCollapsed }"
            :aria-hidden="rd.areDetectionDetailsCollapsed"
            data-testid="rd-detection-details"
          >
            <div class="rd-page__progress">
              <div class="rd-page__progress-meta">
                <span>{{ rd.t(rd.labels.detectionElapsed) }}</span>
                <span>{{ (rd.detection.elapsedMs / 1000).toFixed(1) }}s</span>
              </div>
              <div class="rd-page__progress-track">
                <div
                  :class="progressClass(rd.detection.completed, rd.detection.isCampusNetwork)"
                  :style="{ width: `${rd.detection.progress}%` }"
                />
              </div>
            </div>

            <div class="rd-page__status-list rd-page__status-list--details">
              <div class="rd-page__status-item">
                <span class="rd-page__status-label">{{ rd.t(rd.labels.detectionFetch) }}</span>
                <span :class="statusClass(rd.detection.fetchStatus.tone)">
                  {{ rd.detection.fetchStatus.text }}
                </span>
              </div>
              <div class="rd-page__status-item">
                <span class="rd-page__status-label">{{ rd.t(rd.labels.detectionImage) }}</span>
                <span :class="statusClass(rd.detection.imageStatus.tone)">
                  {{ rd.detection.imageStatus.text }}
                </span>
              </div>
            </div>
          </div>

          <div class="rd-page__status-list">
            <div class="rd-page__status-item">
              <span class="rd-page__status-label">{{ rd.t(rd.labels.overallStatus) }}</span>
              <span :class="statusClass(rd.detection.overallStatus.tone)">
                {{ rd.detection.overallStatus.text }}
              </span>
            </div>
          </div>
        </section>

        <section
          v-if="rd.hasTargetSection || rd.hasProcessedSection"
          class="rd-page__section"
        >
          <h2>{{ rd.t(rd.labels.viewUrl) }}</h2>

          <div
            v-if="rd.hasProcessedSection"
            class="rd-page__url-block"
          >
            <div class="rd-page__url-header">
              <span>{{ rd.t(rd.labels.directUrl) }}</span>
              <button
                class="rd-page__copy"
                type="button"
                @click="rd.copyUrl('direct')"
              >
                {{ rd.copiedField === 'direct' ? rd.t(rd.labels.copied) : rd.t(rd.labels.copy) }}
              </button>
            </div>
            <p class="rd-page__code">
              {{ rd.directUrl || rd.t(rd.labels.noUrl) }}
            </p>
          </div>

          <div
            v-if="rd.hasTargetSection"
            class="rd-page__url-block"
          >
            <div class="rd-page__url-header">
              <span>{{ rd.t(rd.labels.targetUrl) }}</span>
              <button
                class="rd-page__copy"
                type="button"
                @click="rd.copyUrl('webvpn')"
              >
                {{ rd.copiedField === 'webvpn' ? rd.t(rd.labels.copied) : rd.t(rd.labels.copy) }}
              </button>
            </div>
            <p class="rd-page__code">
              {{ rd.webvpnUrl || rd.t(rd.labels.noUrl) }}
            </p>
          </div>
        </section>

        <footer class="rd-page__footer">
          <p>{{ rd.t(rd.labels.pathSource) }}</p>
          <p>{{ rd.t(rd.labels.serviceNote) }}</p>
        </footer>
      </main>
    </div>

    <div
      v-if="rd.isRvpnModalOpen"
      class="rd-page__overlay"
      role="dialog"
      aria-modal="true"
    >
      <div class="rd-page__modal">
        <h2>{{ rd.t(rd.labels.rvpnPromptTitle) }}</h2>
        <p>{{ rd.t(rd.labels.rvpnPromptBody) }}</p>
        <div class="rd-page__modal-actions">
          <button
            class="rd-page__action rd-page__action--rvpn"
            type="button"
            :disabled="!rd.canDirectJump"
            @click="rd.jumpTo(rd.urls.directUrl)"
          >
            {{ rd.t(rd.labels.visitTarget) }}
          </button>
          <button
            class="rd-page__secondary"
            type="button"
            @click="rd.closeRvpnModal"
          >
            {{ rd.t(rd.labels.close) }}
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="rd.isJumping"
      class="rd-page__overlay"
      role="status"
      aria-live="polite"
    >
      <div class="rd-page__modal">
        <div class="rd-page__spinner" />
        <p>{{ rd.t(rd.labels.jumping) }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
:global(*) {
  box-sizing: border-box;
}

.rd-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 2rem 1rem 2.5rem;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%);
  color: #2d3748;
  font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.rd-page__shell {
  width: min(100%, 860px);
}

.rd-page__hero {
  margin-bottom: 1rem;
  text-align: center;
}

.rd-page__title,
.rd-page__subtitle,
.rd-page__section h2,
.rd-page__footer p {
  margin: 0;
}

.rd-page__title {
  font-size: 2rem;
  font-weight: 700;
  color: #2563eb;
}

.rd-page__subtitle {
  margin-top: 0.35rem;
  color: #64748b;
}

.rd-page__card {
  padding: 1.25rem;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
}

.rd-page__mode,
.rd-page__section,
.rd-page__footer {
  margin-top: 1rem;
}

.rd-page__mode {
  margin-top: 0;
  padding: 1rem;
  border-radius: 12px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}

.rd-page__mode-row,
.rd-page__status-item,
.rd-page__url-header,
.rd-page__modal-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.rd-page__mode-label,
.rd-page__status-label {
  color: #64748b;
  margin-right: 0.45rem;
}

.rd-page__recommendation {
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.22);
  color: #166534;
  font-size: 0.86rem;
  font-weight: 600;
}

.rd-page__countdown-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.65rem;
  font-size: 0.94rem;
}

.rd-page__cancel,
.rd-page__secondary,
.rd-page__copy {
  border: 0;
  border-radius: 8px;
  background: #dbeafe;
  color: #1d4ed8;
  padding: 0.5rem 0.8rem;
  font: inherit;
  cursor: pointer;
}

.rd-page__alert {
  margin-top: 1rem;
  padding: 0.9rem 1rem;
  border-radius: 10px;
  font-size: 0.95rem;
}

.rd-page__alert--error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
}

.rd-page__actions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  margin-top: 1rem;
}

.rd-page__action {
  border: 0;
  border-radius: 10px;
  min-height: 2.9rem;
  padding: 0.75rem 1rem;
  font: inherit;
  font-weight: 600;
  color: white;
  cursor: pointer;
}

.rd-page__action:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.rd-page__action--webvpn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.rd-page__action--direct {
  background: linear-gradient(135deg, #4facfe 0%, #00c6ff 100%);
}

.rd-page__action--rvpn {
  background: linear-gradient(135deg, #43e97b 0%, #38bdf8 100%);
}

.rd-page__section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.8rem;
}

.rd-page__detection-details {
  display: grid;
  gap: 0.9rem;
  margin-top: 0;
  opacity: 1;
  max-height: 16rem;
  overflow: hidden;
  transform: translateY(0);
  transform-origin: top;
  transition:
    opacity 0.3s ease,
    max-height 0.3s ease,
    margin-top 0.3s ease,
    transform 0.3s ease;
}

.rd-page__detection-details--collapsed {
  opacity: 0;
  max-height: 0;
  margin-top: -0.35rem;
  pointer-events: none;
  transform: translateY(-0.4rem);
}

.rd-page__progress {
  min-width: 0;
}

.rd-page__progress-meta {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.35rem;
  font-size: 0.88rem;
  color: #64748b;
}

.rd-page__progress-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: #e5e7eb;
  overflow: hidden;
}

.rd-page__progress-bar {
  height: 100%;
  transition: width 0.1s linear;
}

.rd-page__progress-bar--active {
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
}

.rd-page__progress-bar--success {
  background: linear-gradient(90deg, #22c55e, #16a34a);
}

.rd-page__progress-bar--fail {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

.rd-page__status-list {
  display: grid;
  gap: 0.65rem;
  margin-top: 0.9rem;
}

.rd-page__status-list--details {
  margin-top: 0;
}

.rd-page__status-item {
  padding: 0.8rem 0.9rem;
  border-radius: 10px;
  background: #f8fafc;
}

.rd-page__status {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  font-size: 0.88rem;
}

.rd-page__status--success {
  color: #166534;
  background: rgba(187, 247, 208, 0.55);
}

.rd-page__status--fail {
  color: #b91c1c;
  background: rgba(254, 202, 202, 0.6);
}

.rd-page__status--idle,
.rd-page__status--loading,
.rd-page__status--info {
  color: #1d4ed8;
  background: rgba(191, 219, 254, 0.6);
}

.rd-page__url-block + .rd-page__url-block {
  margin-top: 0.75rem;
}

.rd-page__code {
  margin: 0.55rem 0 0;
  padding: 0.8rem 0.95rem;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #f8fafc;
  color: #1e3a5f;
  font-family: 'SFMono-Regular', 'JetBrains Mono', 'Menlo', monospace;
  font-size: 0.9rem;
  line-height: 1.6;
  word-break: break-all;
}

.rd-page__footer {
  display: grid;
  gap: 0.3rem;
  text-align: center;
  color: #64748b;
  font-size: 0.88rem;
}

.rd-page__overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.45);
  z-index: 50;
}

.rd-page__modal {
  width: min(100%, 400px);
  padding: 1.4rem;
  border-radius: 14px;
  background: white;
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.2);
}

.rd-page__modal h2,
.rd-page__modal p {
  margin: 0;
}

.rd-page__modal p {
  margin-top: 0.6rem;
  color: #64748b;
}

.rd-page__modal-actions {
  margin-top: 1rem;
}

.rd-page__spinner {
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  border: 3px solid rgba(37, 99, 235, 0.18);
  border-top-color: #2563eb;
  animation: rd-page-spin 0.8s linear infinite;
  margin-bottom: 0.5rem;
}

@keyframes rd-page-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 720px) {
  .rd-page__actions,
  .rd-page__mode-row,
  .rd-page__countdown-bar,
  .rd-page__section-header,
  .rd-page__status-item,
  .rd-page__url-header,
  .rd-page__modal-actions {
    grid-template-columns: 1fr;
    display: grid;
  }

  .rd-page__mode-row,
  .rd-page__countdown-bar,
  .rd-page__section-header,
  .rd-page__status-item,
  .rd-page__url-header,
  .rd-page__modal-actions {
    align-items: start;
  }
}
</style>
