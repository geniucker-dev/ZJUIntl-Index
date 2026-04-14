import { AES, CFB, Hex, NoPadding, Utf8 } from 'crypto-es'

export type RdMode = 0 | 1 | 2 | 3
export type RdHideMode = 0 | 1 | 2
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
  inputUrl: string
  directUrl?: string
  webvpnUrl?: string
  error?: string
}

export interface RdStatusItem {
  tone: RdStatusTone
  text: string
}

export interface RdLocalizedText {
  zh: string
  en: string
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

const DEFAULT_MODE: RdMode = 0
const DEFAULT_TIME1 = 1
const DEFAULT_TIME2 = 3
const DEFAULT_HIDE: RdHideMode = 2
const WEBVPN_HOST = 'webvpn.zju.edu.cn'
const WEBVPN_SECRET = 'wrdvpnisthebest!'
const CAMPUS_API_URL = 'https://mirrors.zju.edu.cn/api/is_campus_network'
const CAMPUS_IMAGE_PROBE_URL = 'https://www.cc98.org/static/images/98LOGO.ico'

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
    hide: hide === null ? DEFAULT_HIDE : hide === 0 ? 0 : hide === 1 ? 1 : 2,
  }
}

export function isRdPath(path = window.location.pathname): boolean {
  return path === '/rd'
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

function hexFromUtf8(value: string): string {
  const parsed = Utf8.parse(value)
  return parsed.toString()
}

function splitWebVpnProtocol(segment: string): { protocol: 'http' | 'https'; port: string } {
  const match = segment.match(/^(https?)(?:-(\d+))?$/i)
  if (!match) {
    throw new Error(`Unsupported WebVPN protocol segment: ${segment}`)
  }

  const protocol = match[1]
  if (protocol !== 'http' && protocol !== 'https') {
    throw new Error(`Unsupported WebVPN protocol segment: ${segment}`)
  }

  return {
    protocol,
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
  const key = Utf8.parse(WEBVPN_SECRET)
  const iv = Utf8.parse(WEBVPN_SECRET)
  const encrypted = AES.encrypt(hostname, key, {
    iv,
    mode: CFB,
    padding: NoPadding,
  })

  if (!encrypted.ciphertext) {
    throw new Error('WebVPN hostname encryption failed')
  }

  return encrypted.ciphertext.toString()
}

async function decryptHostname(cipherHex: string): Promise<string> {
  const key = Utf8.parse(WEBVPN_SECRET)
  const iv = Utf8.parse(WEBVPN_SECRET)

  return AES.decrypt(
    { ciphertext: Hex.parse(cipherHex) },
    key,
    {
      iv,
      mode: CFB,
      padding: NoPadding,
    }
  ).toString(Utf8)
}

export async function toWebVpnUrl(url: string): Promise<string> {
  const normalized = normalizeRdUrl(url)
  if (!isValidHttpUrl(normalized)) {
    throw new Error(`Invalid URL: ${url}`)
  }

  const { protocol, hostname, port, path } = parseDirectUrl(normalized)
  const cipher = await encryptHostname(hostname)
  const ivHex = hexFromUtf8(WEBVPN_SECRET)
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
  const segments = parsed.pathname.split('/')
  if (segments.length < 3 || !segments[1] || !segments[2]) {
    throw new Error(`Invalid WebVPN path: ${parsed.pathname}`)
  }

  const { protocol, port } = splitWebVpnProtocol(segments[1])
  const encrypted = segments[2]
  if (encrypted.length < 32) {
    throw new Error('Encrypted WebVPN hostname is too short')
  }

  const ivHex = encrypted.slice(0, 32)
  const cipherHex = encrypted.slice(32)
  const defaultIvHex = hexFromUtf8(WEBVPN_SECRET)
  if (ivHex !== defaultIvHex) {
    console.warn('Unexpected WebVPN IV detected; continuing with the standard IV')
  }

  const hostname = await decryptHostname(cipherHex)
  const restPath = segments.slice(3).join('/')
  const suffix = restPath ? `/${restPath}` : ''
  const hash = stripWebVpnWrapperHash(parsed.hash)

  return `${protocol}://${hostname}${port}${suffix}${parsed.search}${hash}`
}

function stripWebVpnWrapperHash(hash: string): string {
  if (!hash) return ''

  const value = hash.slice(1)
  const parts = value.split('&').filter((part) => part && !part.startsWith('wrdrecordvisit='))
  return parts.length > 0 ? `#${parts.join('&')}` : ''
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

  if (isWebVpnUrl(normalized)) {
    try {
      const directUrl = await fromWebVpnUrl(normalized)
      return {
        isValid: true,
        inputUrl: normalized,
        directUrl,
        webvpnUrl: normalized,
      }
    } catch (error) {
      return {
        isValid: true,
        inputUrl: normalized,
        webvpnUrl: normalized,
        error: error instanceof Error ? error.message : 'url-processing-failed',
      }
    }
  }

  try {
    let webvpnUrl: string | undefined
    let conversionError: string | undefined
    try {
      webvpnUrl = await toWebVpnUrl(normalized)
    } catch (error) {
      conversionError = error instanceof Error ? error.message : 'url-processing-failed'
    }

    return {
      isValid: true,
      inputUrl: normalized,
      directUrl: normalized,
      webvpnUrl,
      error: conversionError,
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

export async function detectCampusApi(signal?: AbortSignal): Promise<{ ok: boolean; text: RdLocalizedText; isCampus: boolean }> {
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
      return {
        ok: true,
        text: {
          zh: `校园网 ${code === 1 ? 'IPv4' : 'IPv6'}`,
          en: `Campus network ${code === 1 ? 'IPv4' : 'IPv6'}`,
        },
        isCampus: true,
      }
    }
    return {
      ok: false,
      text: {
        zh: '非校园网',
        en: 'Off campus',
      },
      isCampus: false,
    }
  } catch {
    return {
      ok: false,
      text: {
        zh: '检测失败',
        en: 'Detection failed',
      },
      isCampus: false,
    }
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
