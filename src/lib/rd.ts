export type RdMode = 0 | 1 | 2 | 3
export type RdHideMode = 0 | 1 | 2
export type RdUrlKind = 'direct' | 'webvpn'
export type RdStatusTone = 'idle' | 'loading' | 'success' | 'fail' | 'info'

export interface RdQuery {
  path: string
  rawUrl: string
  normalizedUrl: string
  mode: RdMode
  time1: number
  time2: number
  hide: RdHideMode
}

export interface RdUrlResolution {
  isValid: boolean
  kind?: RdUrlKind
  inputUrl: string
  directUrl?: string
  webvpnUrl?: string
  originalLabelKey?: 'target' | 'processed'
  error?: string
}

export interface RdStatusItem {
  tone: RdStatusTone
  text: string
}

export interface RdDetectionSummary {
  fetchStatus: RdStatusItem
  imageStatus: RdStatusItem
  overallStatus: RdStatusItem
  elapsedMs: number
  progress: number
  isCampusNetwork: boolean | null
  fetchDone: boolean
  imageDone: boolean
  completed: boolean
}

type CryptoWordArray = {
  toString(encoder?: unknown): string
}

type CryptoJSGlobal = {
  AES: {
    encrypt(
      message: string,
      key: unknown,
      options: Record<string, unknown>
    ): { ciphertext: CryptoWordArray }
    decrypt(
      payload: { ciphertext: unknown },
      key: unknown,
      options: Record<string, unknown>
    ): { toString(encoder: unknown): string }
  }
  enc: {
    Utf8: {
      parse(value: string): unknown
      stringify?(value: unknown): string
    }
    Hex: {
      parse(value: string): unknown
      stringify?(value: unknown): string
    }
  }
  mode: {
    CFB: unknown
  }
  pad: {
    NoPadding: unknown
  }
}

const DEFAULT_MODE: RdMode = 0
const DEFAULT_TIME1 = 1
const DEFAULT_TIME2 = 3
const DEFAULT_HIDE: RdHideMode = 0
const WEBVPN_HOST = 'webvpn.zju.edu.cn'
const WEBVPN_SECRET = 'wrdvpnisthebest!'
const CRYPTO_SCRIPT_SRC = '/vendor/crypto-js.min.js'
const CAMPUS_API_URL = 'https://mirrors.zju.edu.cn/api/is_campus_network'
const CAMPUS_IMAGE_PROBE_URL = 'https://www.cc98.org/static/images/98LOGO.ico'

let cryptoJsPromise: Promise<CryptoJSGlobal> | null = null

function toInt(value: string | null): number | null {
  if (value === null || value.trim() === '') return null
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? parsed : null
}

export function normalizeRdUrl(url: string | null | undefined): string {
  const trimmed = (url ?? '').trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `http://${trimmed}`
}

export function parseRdQuery(search = window.location.search, path = window.location.pathname): RdQuery {
  const params = new URLSearchParams(search)
  const mode = toInt(params.get('mode'))
  const time1 = toInt(params.get('time1'))
  const time2 = toInt(params.get('time2'))
  const hide = toInt(params.get('hide'))

  return {
    path,
    rawUrl: params.get('url')?.trim() ?? '',
    normalizedUrl: normalizeRdUrl(params.get('url')),
    mode: mode === 0 || mode === 1 || mode === 2 || mode === 3 ? mode : DEFAULT_MODE,
    time1: time1 && time1 > 0 ? time1 : DEFAULT_TIME1,
    time2: time2 && time2 > 0 ? time2 : DEFAULT_TIME2,
    hide: hide === null || hide === 0 ? DEFAULT_HIDE : hide === 1 ? 1 : 2,
  }
}

export function isRdPath(path = window.location.pathname): boolean {
  return path === '/rd' || path.startsWith('/rd/')
}

export function isWebVpnUrl(url: string): boolean {
  return /^https?:\/\/webvpn\.zju\.edu\.cn\/(https?)(?:-\d+)?\//i.test(url)
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function hexFromUtf8(crypto: CryptoJSGlobal, value: string): string {
  const parsed = crypto.enc.Utf8.parse(value) as CryptoWordArray
  return parsed.toString()
}

async function getCryptoJs(): Promise<CryptoJSGlobal> {
  if (typeof window === 'undefined') {
    throw new Error('CryptoJS is only available in the browser')
  }

  const existing = (window as Window & { CryptoJS?: CryptoJSGlobal }).CryptoJS
  if (existing) return existing

  if (!cryptoJsPromise) {
    cryptoJsPromise = new Promise<CryptoJSGlobal>((resolve, reject) => {
      const found = document.querySelector<HTMLScriptElement>('script[data-rd-crypto="true"]')
      if (found) {
        found.addEventListener('load', () => {
          const loaded = (window as Window & { CryptoJS?: CryptoJSGlobal }).CryptoJS
          if (loaded) resolve(loaded)
          else reject(new Error('CryptoJS loaded without global export'))
        }, { once: true })
        found.addEventListener('error', () => reject(new Error('Failed to load CryptoJS')), { once: true })
        return
      }

      const script = document.createElement('script')
      script.async = true
      script.src = CRYPTO_SCRIPT_SRC
      script.dataset.rdCrypto = 'true'
      script.onload = () => {
        const loaded = (window as Window & { CryptoJS?: CryptoJSGlobal }).CryptoJS
        if (loaded) resolve(loaded)
        else reject(new Error('CryptoJS loaded without global export'))
      }
      script.onerror = () => reject(new Error('Failed to load CryptoJS'))
      document.head.appendChild(script)
    }).catch((error) => {
      cryptoJsPromise = null
      throw error
    })
  }

  return cryptoJsPromise
}

function splitWebVpnProtocol(segment: string): { protocol: 'http' | 'https'; port: string } {
  const match = segment.match(/^(https?)(?:-(\d+))?$/i)
  if (!match) {
    throw new Error(`Unsupported WebVPN protocol segment: ${segment}`)
  }

  return {
    protocol: match[1].toLowerCase() as 'http' | 'https',
    port: match[2] ? `:${match[2]}` : '',
  }
}

function parseDirectUrl(url: string): {
  protocol: 'http' | 'https'
  hostname: string
  port: string
  path: string
} {
  const parsed = new URL(url)
  const protocol = parsed.protocol.replace(':', '')
  if (protocol !== 'http' && protocol !== 'https') {
    throw new Error('Only http/https URLs are supported')
  }

  return {
    protocol,
    hostname: parsed.hostname,
    port: parsed.port ? `:${parsed.port}` : '',
    path: `${parsed.pathname}${parsed.search}${parsed.hash}`.replace(/^\//, ''),
  }
}

async function encryptHostname(hostname: string): Promise<string> {
  const crypto = await getCryptoJs()
  const key = crypto.enc.Utf8.parse(WEBVPN_SECRET)
  const iv = crypto.enc.Utf8.parse(WEBVPN_SECRET)

  return crypto.AES.encrypt(hostname, key, {
    iv,
    mode: crypto.mode.CFB,
    padding: crypto.pad.NoPadding,
    segmentSize: 128,
  }).ciphertext.toString()
}

async function decryptHostname(cipherHex: string): Promise<string> {
  const crypto = await getCryptoJs()
  const key = crypto.enc.Utf8.parse(WEBVPN_SECRET)
  const iv = crypto.enc.Utf8.parse(WEBVPN_SECRET)

  return crypto.AES.decrypt(
    { ciphertext: crypto.enc.Hex.parse(cipherHex) },
    key,
    {
      iv,
      mode: crypto.mode.CFB,
      padding: crypto.pad.NoPadding,
      segmentSize: 128,
    }
  ).toString(crypto.enc.Utf8)
}

export async function toWebVpnUrl(url: string): Promise<string> {
  const normalized = normalizeRdUrl(url)
  if (!isValidHttpUrl(normalized)) {
    throw new Error(`Invalid URL: ${url}`)
  }

  const { protocol, hostname, port, path } = parseDirectUrl(normalized)
  const cipher = await encryptHostname(hostname)
  const ivHex = hexFromUtf8(await getCryptoJs(), WEBVPN_SECRET)
  const protocolSegment = `${protocol}${port ? `-${port.slice(1)}` : ''}`
  const pathSuffix = path ? `/${path}` : ''

  return `https://${WEBVPN_HOST}/${protocolSegment}/${ivHex}${cipher}${pathSuffix}`
}

export async function fromWebVpnUrl(url: string): Promise<string> {
  const normalized = normalizeRdUrl(url)
  if (!isValidHttpUrl(normalized) || !isWebVpnUrl(normalized)) {
    throw new Error(`Invalid WebVPN URL: ${url}`)
  }

  const parsed = new URL(normalized)
  const segments = parsed.pathname.split('/').filter(Boolean)
  if (segments.length < 2) {
    throw new Error(`Invalid WebVPN path: ${parsed.pathname}`)
  }

  const { protocol, port } = splitWebVpnProtocol(segments[0])
  const encrypted = segments[1]
  if (encrypted.length < 32) {
    throw new Error('Encrypted WebVPN hostname is too short')
  }

  const ivHex = encrypted.slice(0, 32)
  const cipherHex = encrypted.slice(32)
  const crypto = await getCryptoJs()
  const defaultIvHex = hexFromUtf8(crypto, WEBVPN_SECRET)
  if (ivHex !== defaultIvHex) {
    console.warn('Unexpected WebVPN IV detected; continuing with the standard IV')
  }

  const hostname = await decryptHostname(cipherHex)
  const restPath = segments.slice(2).join('/')
  const suffix = restPath ? `/${restPath}` : ''

  return `${protocol}://${hostname}${port}${suffix}`
}

export async function resolveRdUrls(url: string): Promise<RdUrlResolution> {
  const normalized = normalizeRdUrl(url)
  if (!normalized) {
    return {
      isValid: false,
      inputUrl: '',
      error: 'empty-url',
    }
  }

  if (!isValidHttpUrl(normalized)) {
    return {
      isValid: false,
      inputUrl: normalized,
      error: 'invalid-url',
    }
  }

  try {
    if (isWebVpnUrl(normalized)) {
      const directUrl = await fromWebVpnUrl(normalized)
      return {
        isValid: true,
        kind: 'webvpn',
        inputUrl: normalized,
        directUrl,
        webvpnUrl: normalized,
        originalLabelKey: 'processed',
      }
    }

    const webvpnUrl = await toWebVpnUrl(normalized)
    return {
      isValid: true,
      kind: 'direct',
      inputUrl: normalized,
      directUrl: normalized,
      webvpnUrl,
      originalLabelKey: 'target',
    }
  } catch (error) {
    return {
      isValid: false,
      inputUrl: normalized,
      error: error instanceof Error ? error.message : 'url-processing-failed',
    }
  }
}

export function getCountdownTarget(mode: RdMode, isCampusNetwork: boolean, urls: RdUrlResolution): string | null {
  if (!urls.isValid) return null
  if (mode === 1) return urls.directUrl ?? null
  if (mode === 2) return urls.webvpnUrl ?? null
  if (mode === 3) return null
  return isCampusNetwork ? (urls.directUrl ?? null) : (urls.webvpnUrl ?? null)
}

export function getCountdownSeconds(mode: RdMode, query: Pick<RdQuery, 'time1' | 'time2'>, isCampusNetwork: boolean): number {
  if (mode === 1) return query.time1
  if (mode === 2) return query.time2
  return isCampusNetwork ? query.time1 : query.time2
}

export async function detectCampusApi(signal?: AbortSignal): Promise<{ ok: boolean; text: string; isCampus: boolean }> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 3000)
  const forwardAbort = () => controller.abort()
  signal?.addEventListener('abort', forwardAbort, { once: true })

  try {
    const response = await fetch(CAMPUS_API_URL, {
      method: 'GET',
      cache: 'no-cache',
      signal: controller.signal,
    })
    const text = (await response.text()).trim()
    const code = Number.parseInt(text, 10)
    if (code === 1 || code === 2) {
      return { ok: true, text: `校园网 ${code === 1 ? 'IPv4' : 'IPv6'}`, isCampus: true }
    }
    return { ok: false, text: '非校园网', isCampus: false }
  } catch {
    return { ok: false, text: '检测失败', isCampus: false }
  } finally {
    window.clearTimeout(timeoutId)
    signal?.removeEventListener('abort', forwardAbort)
  }
}

export function probeCampusImage(signal?: AbortSignal): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    const timeoutId = window.setTimeout(() => {
      cleanup()
      reject(new Error('Image load timeout'))
    }, 1500)

    const onAbort = () => {
      cleanup()
      reject(new DOMException('Aborted', 'AbortError'))
    }

    function cleanup() {
      window.clearTimeout(timeoutId)
      image.onload = null
      image.onerror = null
      signal?.removeEventListener('abort', onAbort)
    }

    image.onload = () => {
      cleanup()
      resolve(true)
    }

    image.onerror = () => {
      cleanup()
      reject(new Error('Image load error'))
    }

    signal?.addEventListener('abort', onAbort, { once: true })
    image.src = `${CAMPUS_IMAGE_PROBE_URL}?t=${Date.now()}`
  })
}

export function detectLocale(): 'zh' | 'en' {
  if (typeof document !== 'undefined') {
    const htmlLang = document.documentElement.lang.toLowerCase()
    if (htmlLang.startsWith('en')) return 'en'
    if (htmlLang.startsWith('zh')) return 'zh'
  }

  if (typeof navigator !== 'undefined') {
    return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  }

  return 'zh'
}
