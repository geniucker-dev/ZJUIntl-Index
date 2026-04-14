import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  detectCampusApi,
  detectLocale,
  getCountdownSeconds,
  getCountdownTarget,
  isValidHttpUrl,
  isWebVpnUrl,
  parseRdQuery,
  probeCampusImage,
  resolveRdUrls,
  type RdDetectionSummary,
  type RdMode,
  type RdQuery,
  type RdStatusItem,
  type RdUrlResolution,
} from '../lib/rd'
import { subscribeToLocationChanges } from '../lib/navigation'

type Locale = 'zh' | 'en'

type MessageDict = Record<Locale, string>

const copyFeedbackTimerMs = 1600
const detectionCollapseDelayMs = 1000
const modeTexts: Record<RdMode, MessageDict> = {
  0: { zh: '自动选择', en: 'Auto choose' },
  1: { zh: '默认直接访问', en: 'Prefer direct access' },
  2: { zh: '默认 WebVPN 访问', en: 'Prefer WebVPN access' },
  3: { zh: '手动选择', en: 'Manual choice' },
}

const labels = {
  title: { zh: 'ZJUI 智能跳转', en: 'ZJUI smart redirect' },
  subtitle: { zh: '智能检测网络环境并提供访问路径。', en: 'Smart redirect helper.' },
  targetUrl: { zh: 'WebVPN 网址', en: 'WebVPN URL' },
  directUrl: { zh: '直连网址', en: 'Direct URL' },
  directAccess: { zh: '直接访问', en: 'Direct access' },
  webvpnAccess: { zh: 'WebVPN 访问', en: 'WebVPN access' },
  jumping: { zh: '正在跳转…', en: 'Redirecting…' },
  cancelAutoJump: { zh: '取消自动跳转', en: 'Cancel auto jump' },
  retryDetection: { zh: '重新检测', en: 'Retry detection' },
  copy: { zh: '复制', en: 'Copy' },
  copied: { zh: '已复制', en: 'Copied' },
  rvpnLogin: { zh: '登录 RVPN', en: 'Login RVPN' },
  rvpnPromptTitle: { zh: 'RVPN 登录提示', en: 'RVPN login' },
  rvpnPromptBody: {
    zh: '请先在新标签页完成 RVPN 登录，再继续访问目标网址。',
    en: 'Complete RVPN login in the new tab, then continue to the target URL.',
  },
  visitTarget: { zh: '访问目标网址', en: 'Open target URL' },
  close: { zh: '关闭', en: 'Close' },
  pathSource: { zh: 'by ZJUIntl Index', en: 'by ZJUIntl Index' },
  serviceNote: { zh: '本服务仅供浙江大学师生使用', en: 'For Zhejiang University users only' },
  urlError: { zh: '网址存在错误，无法自动跳转。', en: 'The URL is invalid and cannot be redirected automatically.' },
  noUrl: { zh: '未检测到目标 URL。', en: 'No target URL was provided.' },
  mode: { zh: '模式', en: 'Mode' },
  detection: { zh: '网络检测', en: 'Network detection' },
  detectionElapsed: { zh: '检测耗时', en: 'Elapsed' },
  detectionFetch: { zh: '校园网 API', en: 'Campus API' },
  detectionImage: { zh: 'CC98 探测', en: 'CC98 probe' },
  overallStatus: { zh: '综合结论', en: 'Overall verdict' },
  countdown: { zh: '自动跳转倒计时', en: 'Auto-jump countdown' },
  viewUrl: { zh: '查看 URL', en: 'View URL' },
}

function t(locale: Locale, value: MessageDict): string {
  return value[locale]
}

function makeStatus(locale: Locale, tone: RdStatusItem['tone'], zh: string, en: string): RdStatusItem {
  return { tone, text: locale === 'zh' ? zh : en }
}

function defaultDetection(locale: Locale): RdDetectionSummary {
  return {
    fetchStatus: makeStatus(locale, 'idle', '待开始', 'Not started'),
    imageStatus: makeStatus(locale, 'idle', '待开始', 'Not started'),
    overallStatus: makeStatus(locale, 'info', '等待检测', 'Waiting for detection'),
    elapsedMs: 0,
    progress: 0,
    isCampusNetwork: null,
    fetchDone: false,
    imageDone: false,
    completed: false,
  }
}

export function useRdPage() {
  const locale = ref<Locale>(detectLocale())
  const query = ref<RdQuery>(parseRdQuery())
  const urls = ref<RdUrlResolution>({ isValid: false, inputUrl: '', error: 'empty-url' })
  const detection = ref<RdDetectionSummary>(defaultDetection(locale.value))
  const countdownSeconds = ref<number | null>(null)
  const countdownTarget = ref<string | null>(null)
  const isAutoJumpCancelled = ref(false)
  const isJumping = ref(false)
  const copiedField = ref<'webvpn' | 'direct' | null>(null)
  const processingError = ref<string | null>(null)
  const isRvpnModalOpen = ref(false)
  const areDetectionDetailsCollapsed = ref(false)

  let detectionTimer: number | null = null
  let countdownTimer: number | null = null
  let detectionAbort: AbortController | null = null
  let copyFeedbackTimer: number | null = null
  let detectionCollapseTimer: number | null = null
  let probeRetryTimer: number | null = null
  let isDetectionResolved = false
  let detectionRunId = 0
  let locationRefreshRunId = 0
  let stopLocationSync: (() => void) | null = null

  const modeText = computed(() => t(locale.value, modeTexts[query.value.mode]))
  const recommendationText = computed(() => {
    if (query.value.mode !== 0 && query.value.mode !== 3) return ''
    if (detection.value.isCampusNetwork === null) return ''
    return detection.value.isCampusNetwork
      ? locale.value === 'zh'
        ? '推荐直接访问'
        : 'Recommended: direct access'
      : locale.value === 'zh'
        ? '推荐 WebVPN 访问'
        : 'Recommended: WebVPN access'
  })
  const webvpnUrl = computed(() => urls.value.webvpnUrl ?? '')
  const directUrl = computed(() => urls.value.directUrl ?? '')
  const hasTargetSection = computed(() => query.value.hide !== 0)
  const hasProcessedSection = computed(() => query.value.hide !== 1)
  const canDirectJump = computed(() => Boolean(urls.value.isValid && urls.value.directUrl))
  const canWebVpnJump = computed(() => Boolean(urls.value.isValid && urls.value.webvpnUrl))
  function clearDetectionTimer() {
    if (detectionTimer !== null) {
      window.clearInterval(detectionTimer)
      detectionTimer = null
    }
  }

  function clearCountdownTimer() {
    if (countdownTimer !== null) {
      window.clearInterval(countdownTimer)
      countdownTimer = null
    }
  }

  function clearCopyFeedbackTimer() {
    if (copyFeedbackTimer !== null) {
      window.clearTimeout(copyFeedbackTimer)
      copyFeedbackTimer = null
    }
  }

  function clearDetectionCollapseTimer() {
    if (detectionCollapseTimer !== null) {
      window.clearTimeout(detectionCollapseTimer)
      detectionCollapseTimer = null
    }
  }

  function clearProbeRetryTimer() {
    if (probeRetryTimer !== null) {
      window.clearTimeout(probeRetryTimer)
      probeRetryTimer = null
    }
  }

  function isActiveDetectionRun(runId: number) {
    return detectionRunId === runId
  }

  function resetDetection() {
    detectionAbort?.abort()
    detectionAbort = null
    clearDetectionTimer()
    clearDetectionCollapseTimer()
    clearProbeRetryTimer()
    isDetectionResolved = false
    areDetectionDetailsCollapsed.value = false
    detection.value = defaultDetection(locale.value)
  }

  function stopCountdown() {
    clearCountdownTimer()
    countdownSeconds.value = null
    countdownTarget.value = null
  }

  function setOverallCampusVerdict(isCampus: boolean, elapsedMs: number) {
    detection.value = {
      ...detection.value,
      completed: true,
      isCampusNetwork: isCampus,
      elapsedMs,
      progress: 100,
      overallStatus: isCampus
        ? makeStatus(locale.value, 'success', '✅ 您已成功连接校园网', '✅ Campus network detected')
        : makeStatus(locale.value, 'fail', '❌ 非校园网', '❌ Off campus network'),
    }

    clearDetectionCollapseTimer()
    detectionCollapseTimer = window.setTimeout(() => {
      areDetectionDetailsCollapsed.value = true
    }, detectionCollapseDelayMs)

    if (query.value.mode === 0 && !isAutoJumpCancelled.value) {
      startCountdown(isCampus)
    }
  }

  function maybeFinalizeDetection() {
    if (isDetectionResolved) return
    const current = detection.value
    if (current.isCampusNetwork && (current.fetchDone || current.imageDone)) {
      isDetectionResolved = true
      clearDetectionTimer()
      setOverallCampusVerdict(true, current.elapsedMs)
      return
    }

    if (current.fetchDone && current.imageDone) {
      isDetectionResolved = true
      clearDetectionTimer()
      setOverallCampusVerdict(false, current.elapsedMs)
    }
  }

  async function runDetection() {
    resetDetection()
    const runId = ++detectionRunId
    const startedAt = Date.now()
    const abortController = new AbortController()
    detectionAbort = abortController
    detection.value = {
      ...defaultDetection(locale.value),
      fetchStatus: makeStatus(locale.value, 'loading', '检测中…', 'Checking…'),
      imageStatus: makeStatus(locale.value, 'loading', '检测中…', 'Checking…'),
      overallStatus: makeStatus(locale.value, 'info', '正在判断…', 'Evaluating…'),
    }

    detectionTimer = window.setInterval(() => {
      const elapsedMs = Date.now() - startedAt
      detection.value = {
        ...detection.value,
        elapsedMs,
        progress: Math.min((elapsedMs / 3000) * 100, 100),
      }
    }, 100)

    detectCampusApi(abortController.signal).then((result) => {
      if (!isActiveDetectionRun(runId)) return

      detection.value = {
        ...detection.value,
        fetchDone: true,
        fetchStatus: makeStatus(
          locale.value,
          result.ok ? 'success' : 'fail',
          result.text.zh,
          result.text.en
        ),
        isCampusNetwork: result.isCampus ? true : detection.value.isCampusNetwork,
      }
      maybeFinalizeDetection()
    })

    const probeOnce = () => probeCampusImage(abortController.signal)
    probeOnce()
      .catch(() => new Promise<boolean>((resolve, reject) => {
        probeRetryTimer = window.setTimeout(() => {
          if (!isActiveDetectionRun(runId)) {
            reject(new DOMException('Aborted', 'AbortError'))
            return
          }
          probeOnce().then(resolve).catch(reject)
        }, 100)
      }))
      .then(() => {
        if (!isActiveDetectionRun(runId)) return

        detection.value = {
          ...detection.value,
          imageDone: true,
          imageStatus: makeStatus(locale.value, 'success', '连接成功', 'Reachable'),
          isCampusNetwork: true,
        }
        maybeFinalizeDetection()
      })
      .catch(() => {
        if (!isActiveDetectionRun(runId)) return

        detection.value = {
          ...detection.value,
          imageDone: true,
          imageStatus: makeStatus(locale.value, 'fail', '连接失败', 'Probe failed'),
        }
        maybeFinalizeDetection()
      })
  }

  function startCountdown(isCampusNetwork: boolean) {
    if (!urls.value.isValid || isAutoJumpCancelled.value) return

    const seconds = getCountdownSeconds(query.value.mode, query.value, isCampusNetwork)
    const target = getCountdownTarget(query.value.mode, isCampusNetwork, urls.value)
    if (!target) return

    stopCountdown()
    countdownSeconds.value = seconds
    countdownTarget.value = target

    if (seconds <= 0) {
      jumpTo(target)
      return
    }

    countdownTimer = window.setInterval(() => {
      const next = (countdownSeconds.value ?? 0) - 1
      countdownSeconds.value = next
      if (next <= 0 && countdownTarget.value) {
        const destination = countdownTarget.value
        stopCountdown()
        jumpTo(destination)
      }
    }, 1000)
  }

  async function refreshFromLocation() {
    const currentRefreshRunId = ++locationRefreshRunId

    locale.value = detectLocale()
    query.value = parseRdQuery()
    processingError.value = null
    isAutoJumpCancelled.value = false
    isJumping.value = false
    isRvpnModalOpen.value = false
    areDetectionDetailsCollapsed.value = false
    stopCountdown()
    resetDetection()

    const canStartDirectModeEarly = query.value.mode === 1
      && Boolean(query.value.normalizedUrl)
      && isValidHttpUrl(query.value.normalizedUrl)
      && !isWebVpnUrl(query.value.normalizedUrl)

    if (canStartDirectModeEarly) {
      urls.value = {
        isValid: true,
        inputUrl: query.value.normalizedUrl,
        directUrl: query.value.normalizedUrl,
      }
      startCountdown(true)
    }

    const resolvedUrls = await resolveRdUrls(query.value.normalizedUrl)
    if (currentRefreshRunId !== locationRefreshRunId) {
      return
    }

    urls.value = resolvedUrls
    if (!resolvedUrls.isValid) {
      processingError.value = resolvedUrls.error ?? 'invalid-url'
    } else if (query.value.mode === 1 && !canStartDirectModeEarly) {
      startCountdown(true)
    } else if (query.value.mode === 2) {
      startCountdown(false)
    }

    void runDetection()
  }

  function cancelAutoJump() {
    isAutoJumpCancelled.value = true
    stopCountdown()
  }

  function jumpTo(url: string | null | undefined) {
    if (!url || !urls.value.isValid) return
    stopCountdown()
    isRvpnModalOpen.value = false
    isJumping.value = true
    window.setTimeout(() => {
      window.location.href = url
    }, 500)
  }

  function openRvpn() {
    window.open('https://vpn.zju.edu.cn/', '_blank', 'noopener,noreferrer')
    isRvpnModalOpen.value = true
  }

  function closeRvpnModal() {
    isRvpnModalOpen.value = false
  }

  async function copyUrl(field: 'webvpn' | 'direct') {
    const value = field === 'webvpn' ? webvpnUrl.value : directUrl.value
    if (!value) return
    await navigator.clipboard.writeText(value)
    copiedField.value = field
    clearCopyFeedbackTimer()
    copyFeedbackTimer = window.setTimeout(() => {
      copiedField.value = null
    }, copyFeedbackTimerMs)
  }

  onMounted(() => {
    void refreshFromLocation()
    stopLocationSync = subscribeToLocationChanges(() => {
      void refreshFromLocation()
    })
  })

  onBeforeUnmount(() => {
    stopLocationSync?.()
    stopLocationSync = null
    resetDetection()
    stopCountdown()
    clearCopyFeedbackTimer()
  })

  return {
    locale,
    labels,
    query,
    urls,
    detection,
    modeText,
    recommendationText,
    webvpnUrl,
    directUrl,
    hasTargetSection,
    hasProcessedSection,
    canDirectJump,
    canWebVpnJump,
    countdownSeconds,
    countdownTarget,
    isAutoJumpCancelled,
    isJumping,
    copiedField,
    processingError,
    isRvpnModalOpen,
    areDetectionDetailsCollapsed,
    cancelAutoJump,
    closeRvpnModal,
    copyUrl,
    jumpTo,
    openRvpn,
    refreshFromLocation,
    t: (value: MessageDict) => t(locale.value, value),
  }
}
