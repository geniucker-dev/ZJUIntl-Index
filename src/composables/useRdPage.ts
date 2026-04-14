import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  detectCampusApi,
  detectLocale,
  getCountdownSeconds,
  getCountdownTarget,
  isRdPath,
  parseRdQuery,
  probeCampusImage,
  resolveRdUrls,
  type RdDetectionSummary,
  type RdMode,
  type RdQuery,
  type RdStatusItem,
  type RdUrlResolution,
} from '../lib/rd'

type Locale = 'zh' | 'en'

type MessageDict = Record<Locale, string>

const copyFeedbackTimerMs = 1600
const routeWarning: MessageDict = {
  zh: '当前组件设计给 /rd 页面使用。',
  en: 'This component is intended for the /rd page.',
}

const modeTexts: Record<RdMode, MessageDict> = {
  0: { zh: '自动选择', en: 'Auto choose' },
  1: { zh: '默认直接访问', en: 'Prefer direct access' },
  2: { zh: '默认 WebVPN 访问', en: 'Prefer WebVPN access' },
  3: { zh: '手动选择', en: 'Manual choice' },
}

const labels = {
  title: { zh: 'ZJUI 智能跳转', en: 'ZJUI smart redirect' },
  subtitle: {
    zh: '复刻 zjuers.com/rd 的核心行为：识别目标网址、生成 WebVPN 地址、检测校园网并自动或手动跳转。',
    en: 'Replicates the core flow of zjuers.com/rd: URL parsing, WebVPN conversion, campus-network detection, and auto/manual redirect.',
  },
  targetUrl: { zh: '目标网址', en: 'Target URL' },
  processedUrl: { zh: '处理结果', en: 'Processed URL' },
  originalUrl: { zh: '原始 URL', en: 'Original URL' },
  convertedUrl: { zh: '转换后 URL', en: 'Converted URL' },
  directAccess: { zh: '直接访问', en: 'Direct access' },
  webvpnAccess: { zh: 'WebVPN 访问', en: 'WebVPN access' },
  jumpNow: { zh: '立即跳转', en: 'Jump now' },
  jumping: { zh: '正在跳转…', en: 'Redirecting…' },
  cancelAutoJump: { zh: '取消自动跳转', en: 'Cancel auto jump' },
  retryDetection: { zh: '重新检测', en: 'Retry detection' },
  copy: { zh: '复制', en: 'Copy' },
  copied: { zh: '已复制', en: 'Copied' },
  urlError: { zh: '网址存在错误，无法自动跳转。', en: 'The URL is invalid and cannot be redirected automatically.' },
  noUrl: { zh: '未检测到目标 URL。', en: 'No target URL was provided.' },
  invalidUrl: { zh: '无法识别的网址', en: 'Unrecognized URL' },
  currentPath: { zh: '当前路径', en: 'Current path' },
  mode: { zh: '模式', en: 'Mode' },
  detection: { zh: '网络检测', en: 'Network detection' },
  detectionElapsed: { zh: '检测耗时', en: 'Elapsed' },
  detectionFetch: { zh: '校园网 API', en: 'Campus API' },
  detectionImage: { zh: 'CC98 探测', en: 'CC98 probe' },
  overallStatus: { zh: '综合结论', en: 'Overall verdict' },
  countdown: { zh: '自动跳转倒计时', en: 'Auto-jump countdown' },
  manualActions: { zh: '手动操作', en: 'Manual actions' },
  viewUrl: { zh: '查看 URL', en: 'View URL' },
  routeWarning,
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
  const copiedField = ref<'target' | 'processed' | null>(null)
  const processingError = ref<string | null>(null)

  let detectionTimer: number | null = null
  let countdownTimer: number | null = null
  let detectionAbort: AbortController | null = null
  let copyFeedbackTimer: number | null = null
  let isDetectionResolved = false

  const pathWarning = computed(() => (!isRdPath(query.value.path) ? t(locale.value, labels.routeWarning) : ''))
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
  const targetUrl = computed(() => urls.value.directUrl ?? urls.value.inputUrl)
  const processedUrl = computed(() => urls.value.webvpnUrl ?? '')
  const hasTargetSection = computed(() => query.value.hide !== 0)
  const hasProcessedSection = computed(() => query.value.hide !== 1)
  const canDirectJump = computed(() => Boolean(urls.value.isValid && urls.value.directUrl))
  const canWebVpnJump = computed(() => Boolean(urls.value.isValid && urls.value.webvpnUrl))
  const autoCountdownLabel = computed(() => {
    const target = countdownTarget.value
    if (!target) return ''
    if (target === urls.value.webvpnUrl) {
      return t(locale.value, labels.webvpnAccess)
    }
    return t(locale.value, labels.directAccess)
  })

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

  function resetDetection() {
    detectionAbort?.abort()
    detectionAbort = null
    clearDetectionTimer()
    isDetectionResolved = false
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
      overallStatus: isCampus
        ? makeStatus(locale.value, 'success', '✅ 您已成功连接校园网', '✅ Campus network detected')
        : makeStatus(locale.value, 'fail', '❌ 非校园网', '❌ Off campus network'),
    }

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
    const startedAt = Date.now()
    detectionAbort = new AbortController()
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

    detectCampusApi(detectionAbort.signal).then((result) => {
      detection.value = {
        ...detection.value,
        fetchDone: true,
        fetchStatus: makeStatus(locale.value, result.ok ? 'success' : 'fail', result.text, result.text),
        isCampusNetwork: result.isCampus ? true : detection.value.isCampusNetwork,
      }
      maybeFinalizeDetection()
    })

    const probeOnce = () => probeCampusImage(detectionAbort?.signal)
    probeOnce()
      .catch(() => new Promise<boolean>((resolve, reject) => {
        window.setTimeout(() => {
          probeOnce().then(resolve).catch(reject)
        }, 100)
      }))
      .then(() => {
        detection.value = {
          ...detection.value,
          imageDone: true,
          imageStatus: makeStatus(locale.value, 'success', '连接成功', 'Reachable'),
          isCampusNetwork: true,
        }
        maybeFinalizeDetection()
      })
      .catch(() => {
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
    locale.value = detectLocale()
    query.value = parseRdQuery()
    processingError.value = null
    isAutoJumpCancelled.value = false
    isJumping.value = false
    stopCountdown()
    resetDetection()

    urls.value = await resolveRdUrls(query.value.normalizedUrl)
    if (!urls.value.isValid) {
      processingError.value = urls.value.error ?? 'invalid-url'
      return
    }

    if (query.value.mode === 1) {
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
    isJumping.value = true
    window.setTimeout(() => {
      window.location.href = url
    }, 500)
  }

  async function copyUrl(field: 'target' | 'processed') {
    const value = field === 'target' ? targetUrl.value : processedUrl.value
    if (!value) return
    await navigator.clipboard.writeText(value)
    copiedField.value = field
    clearCopyFeedbackTimer()
    copyFeedbackTimer = window.setTimeout(() => {
      copiedField.value = null
    }, copyFeedbackTimerMs)
  }

  function onPopState() {
    void refreshFromLocation()
  }

  onMounted(() => {
    void refreshFromLocation()
    window.addEventListener('popstate', onPopState)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('popstate', onPopState)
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
    targetUrl,
    processedUrl,
    pathWarning,
    hasTargetSection,
    hasProcessedSection,
    canDirectJump,
    canWebVpnJump,
    countdownSeconds,
    countdownTarget,
    autoCountdownLabel,
    isAutoJumpCancelled,
    isJumping,
    copiedField,
    processingError,
    cancelAutoJump,
    copyUrl,
    jumpTo,
    refreshFromLocation,
    t: (value: MessageDict) => t(locale.value, value),
  }
}
