import { cleanup, fireEvent, render, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

const pendingPromise = new Promise<never>(() => {})

async function renderRdPageForMode(mode: 1 | 2) {
  vi.resetModules()
  vi.useFakeTimers()

  const timeParam = mode === 1 ? 'time1=1' : 'time2=1'
  window.history.replaceState({}, '', `/rd?mode=${mode}&url=https://example.com&${timeParam}`)

  const actual = await vi.importActual<typeof import('../src/lib/rd')>('../src/lib/rd')
  vi.doMock('../src/lib/rd', () => ({
    ...actual,
    detectCampusApi: vi.fn(() => pendingPromise),
    probeCampusImage: vi.fn(() => pendingPromise),
    resolveRdUrls: vi.fn(async () => ({
      isValid: true as const,
      inputUrl: 'https://example.com',
      directUrl: 'https://example.com',
      webvpnUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/path',
    })),
  }))

  const { default: RdPage } = await import('../src/components/rd/RdPage.vue')
  return render(RdPage)
}

async function renderRdPageForModeWithPendingResolution(mode: 1 | 2) {
  vi.resetModules()
  vi.useFakeTimers()

  const timeParam = mode === 1 ? 'time1=1' : 'time2=1'
  window.history.replaceState({}, '', `/rd?mode=${mode}&url=https://example.com&${timeParam}`)

  const actual = await vi.importActual<typeof import('../src/lib/rd')>('../src/lib/rd')
  vi.doMock('../src/lib/rd', () => ({
    ...actual,
    detectCampusApi: vi.fn(() => pendingPromise),
    probeCampusImage: vi.fn(() => pendingPromise),
    resolveRdUrls: vi.fn(() => pendingPromise),
  }))

  const { default: RdPage } = await import('../src/components/rd/RdPage.vue')
  return render(RdPage)
}

async function renderRdPageWithControlledResolution(options: {
  initialUrl: string
  resolveRdUrls: (url: string) => Promise<{
    isValid: true
    inputUrl: string
    directUrl?: string
    webvpnUrl?: string
  }>
}) {
  vi.resetModules()
  vi.useFakeTimers()
  window.history.replaceState({}, '', options.initialUrl)

  const actual = await vi.importActual<typeof import('../src/lib/rd')>('../src/lib/rd')
  vi.doMock('../src/lib/rd', () => ({
    ...actual,
    detectCampusApi: vi.fn(() => pendingPromise),
    probeCampusImage: vi.fn(() => pendingPromise),
    resolveRdUrls: vi.fn(options.resolveRdUrls),
  }))

  const { default: RdPage } = await import('../src/components/rd/RdPage.vue')
  return render(RdPage)
}

async function renderRdPageWithResolvedUrls(url: string, resolvedUrls: {
  isValid: true
  inputUrl: string
  directUrl: string
  webvpnUrl: string
}) {
  vi.resetModules()
  window.history.replaceState({}, '', url)

  const actual = await vi.importActual<typeof import('../src/lib/rd')>('../src/lib/rd')
  vi.doMock('../src/lib/rd', () => ({
    ...actual,
    detectCampusApi: vi.fn(() => pendingPromise),
    probeCampusImage: vi.fn(() => pendingPromise),
    resolveRdUrls: vi.fn(async () => resolvedUrls),
  }))

  const { default: RdPage } = await import('../src/components/rd/RdPage.vue')
  return render(RdPage)
}

async function renderRdPageWithDetectionMocks(options: {
  url?: string
  detectCampusApi: () => Promise<{ ok: boolean, isCampus: boolean, text: { zh: string, en: string } }>
  probeCampusImage: () => Promise<boolean>
}) {
  vi.resetModules()
  vi.useFakeTimers()
  window.history.replaceState({}, '', options.url ?? '/rd?mode=3&url=https://example.com')

  const actual = await vi.importActual<typeof import('../src/lib/rd')>('../src/lib/rd')
  vi.doMock('../src/lib/rd', () => ({
    ...actual,
    detectCampusApi: vi.fn(options.detectCampusApi),
    probeCampusImage: vi.fn(options.probeCampusImage),
    resolveRdUrls: vi.fn(async () => ({
      isValid: true as const,
      inputUrl: 'https://example.com',
      directUrl: 'https://example.com',
      webvpnUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/path',
    })),
  }))

  const { default: RdPage } = await import('../src/components/rd/RdPage.vue')
  return render(RdPage)
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.resetModules()
  vi.doUnmock('../src/lib/rd')
  window.history.replaceState({}, '', '/')
})

describe('RdPage auto-jump modes', () => {
  it('auto-jumps in mode 1 without waiting for detection to finish', async () => {
    const view = await renderRdPageForMode(1)

    expect(await view.findByText(/Auto-jump countdown|自动跳转倒计时/i)).toBeTruthy()
    expect(view.getByText(/Evaluating…|正在判断…/i)).toBeTruthy()

    await vi.advanceTimersByTimeAsync(1000)

    expect(await view.findByText(/Redirecting…|正在跳转…/i)).toBeTruthy()
  })

  it('starts direct-mode countdown before webvpn generation resolves', async () => {
    const view = await renderRdPageForModeWithPendingResolution(1)

    expect(await view.findByText(/Auto-jump countdown|自动跳转倒计时/i)).toBeTruthy()
    expect(view.getByText('https://example.com')).toBeTruthy()
  })

  it('auto-jumps in mode 2 without waiting for detection to finish', async () => {
    const view = await renderRdPageForMode(2)

    expect(await view.findByText(/Auto-jump countdown|自动跳转倒计时/i)).toBeTruthy()
    expect(view.getByText(/Evaluating…|正在判断…/i)).toBeTruthy()

    await vi.advanceTimersByTimeAsync(1000)

    expect(await view.findByText(/Redirecting…|正在跳转…/i)).toBeTruthy()
  })

  it('shows webvpn url and direct url instead of processed result', async () => {
    const view = await renderRdPageWithResolvedUrls('/rd?mode=3&url=https://webvpn.zju.edu.cn/https/mockcipher/path', {
      isValid: true,
      inputUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/path',
      directUrl: 'https://example.com/page?a=1#frag',
      webvpnUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/path',
    })

    expect(await view.findByText(/WebVPN URL|WebVPN 网址/i)).toBeTruthy()
    expect(view.getByText(/Direct URL|直连网址/i)).toBeTruthy()
    expect(view.queryByText(/Processed URL|处理结果/i)).toBeNull()
    expect(view.getByText('https://webvpn.zju.edu.cn/https/mockcipher/path')).toBeTruthy()
    expect(view.getByText('https://example.com/page?a=1#frag')).toBeTruthy()
  })

  it('finishes the progress bar in green and collapses detection details after completion', async () => {
    const view = await renderRdPageWithDetectionMocks({
      detectCampusApi: async () => ({ ok: true, isCampus: true, text: { zh: '校园网 IPv4', en: 'Campus network IPv4' } }),
      probeCampusImage: () => pendingPromise,
    })

    expect(await view.findByText(/Campus network detected|您已成功连接校园网/i)).toBeTruthy()

    const details = view.getByTestId('rd-detection-details')
    const progressBar = details.querySelector('.rd-page__progress-bar')
    expect(progressBar?.getAttribute('style')).toContain('width: 100%')
    expect(progressBar?.classList.contains('rd-page__progress-bar--success')).toBe(true)
    expect(details.classList.contains('rd-page__detection-details--collapsed')).toBe(false)

    await vi.advanceTimersByTimeAsync(999)
    expect(details.classList.contains('rd-page__detection-details--collapsed')).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(details.classList.contains('rd-page__detection-details--collapsed')).toBe(true)
    expect(view.getByText(/Campus network detected|您已成功连接校园网/i)).toBeTruthy()
  })

  it('finishes the progress bar in red and restores detection details on retry', async () => {
    let detectCallCount = 0
    let probeCallCount = 0

    const view = await renderRdPageWithDetectionMocks({
      detectCampusApi: async () => {
        detectCallCount += 1
        if (detectCallCount === 1) {
          return { ok: false, isCampus: false, text: { zh: '非校园网', en: 'Off campus' } }
        }

        return pendingPromise
      },
      probeCampusImage: () => {
        probeCallCount += 1
        if (probeCallCount <= 2) {
          return Promise.reject(new Error('probe failed'))
        }

        return pendingPromise
      },
    })

    await vi.advanceTimersByTimeAsync(100)
    expect(await view.findByText(/Off campus network|非校园网/i)).toBeTruthy()

    const details = view.getByTestId('rd-detection-details')
    const progressBar = details.querySelector('.rd-page__progress-bar')
    expect(progressBar?.getAttribute('style')).toContain('width: 100%')
    expect(progressBar?.classList.contains('rd-page__progress-bar--fail')).toBe(true)

    await vi.advanceTimersByTimeAsync(1000)
    expect(details.classList.contains('rd-page__detection-details--collapsed')).toBe(true)

    await fireEvent.click(view.getByRole('button', { name: /Retry detection|重新检测/i }))
    expect(details.classList.contains('rd-page__detection-details--collapsed')).toBe(false)

    const retryProgressBar = details.querySelector('.rd-page__progress-bar')
    expect(retryProgressBar?.getAttribute('style')).toContain('width: 0%')
    expect(retryProgressBar?.classList.contains('rd-page__progress-bar--active')).toBe(true)
  })

  it('shows localized campus api status text in english', async () => {
    document.documentElement.lang = 'en'

    const view = await renderRdPageWithDetectionMocks({
      detectCampusApi: async () => ({ ok: false, isCampus: false, text: { zh: '非校园网', en: 'Off campus' } }),
      probeCampusImage: () => pendingPromise,
    })

    expect(await view.findByText('Off campus')).toBeTruthy()
    expect(view.queryByText('非校园网')).toBeNull()
  })

  it('ignores stale image retry results after retry detection starts a new run', async () => {
    let probeCallCount = 0
    let firstRunResolve: (() => void) | undefined

    const view = await renderRdPageWithDetectionMocks({
      detectCampusApi: async () => pendingPromise,
      probeCampusImage: () => {
        probeCallCount += 1
        if (probeCallCount === 1) {
          return Promise.reject(new Error('first failure'))
        }
        if (probeCallCount === 2) {
          return new Promise<boolean>((resolve) => {
            firstRunResolve = () => resolve(true)
          })
        }
        return pendingPromise
      },
    })

    await vi.advanceTimersByTimeAsync(50)
    await fireEvent.click(view.getByRole('button', { name: /Retry detection|重新检测/i }))
    await vi.advanceTimersByTimeAsync(100)
    if (typeof firstRunResolve === 'function') {
      firstRunResolve()
    }
    await Promise.resolve()

    expect(view.getByText(/Evaluating…|正在判断…/i)).toBeTruthy()
    expect(view.queryByText(/Reachable|连接成功/i)).toBeNull()
  })

  it('opens RVPN login in a new tab and lets the modal close without jumping', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    const view = await renderRdPageWithResolvedUrls('/rd?mode=3&url=https://example.com', {
      isValid: true,
      inputUrl: 'https://example.com',
      directUrl: 'https://example.com',
      webvpnUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/path',
    })

    await fireEvent.click(view.getByRole('button', { name: /Login RVPN|登录 RVPN/i }))

    expect(openSpy).toHaveBeenCalledWith('https://vpn.zju.edu.cn/', '_blank', 'noopener,noreferrer')

    const dialog = view.getByRole('dialog')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(within(dialog).getByRole('heading', { name: /RVPN login|RVPN 登录提示/i })).toBeTruthy()
    expect(within(dialog).getByText(/Complete RVPN login in the new tab|请先在新标签页完成 RVPN 登录/i)).toBeTruthy()

    await fireEvent.click(view.getByRole('button', { name: /Close|关闭/i }))

    expect(view.queryByRole('dialog')).toBeNull()
    expect(view.queryByRole('status')).toBeNull()
  })

  it('uses the modal CTA to start the direct-url jump flow', async () => {
    vi.useFakeTimers()
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    const view = await renderRdPageWithResolvedUrls('/rd?mode=3&url=https://example.com', {
      isValid: true,
      inputUrl: 'https://example.com',
      directUrl: 'https://example.com/target',
      webvpnUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/path',
    })

    await fireEvent.click(view.getByRole('button', { name: /Login RVPN|登录 RVPN/i }))
    expect(openSpy).toHaveBeenCalledTimes(1)

    await fireEvent.click(view.getByRole('button', { name: /Open target URL|访问目标网址/i }))

    expect(view.queryByRole('dialog')).toBeNull()
    expect(view.getByRole('status')).toBeTruthy()
  })

  it('refreshes rd state when replaceState changes only the query on /rd', async () => {
    vi.useFakeTimers()
    const view = await renderRdPageForMode(3 as 1 | 2)

    expect(await view.findByText(/Manual choice|手动选择/i)).toBeTruthy()
    expect(view.queryByText(/Auto-jump countdown|自动跳转倒计时/i)).toBeNull()

    history.replaceState({}, '', '/rd?mode=1&url=https://example.com&time1=1')
    await Promise.resolve()

    expect(await view.findByText(/Prefer direct access|默认直接访问/i)).toBeTruthy()
    expect(await view.findByText(/Auto-jump countdown|自动跳转倒计时/i)).toBeTruthy()
  })

  it('ignores stale resolveRdUrls results after the rd query changes again', async () => {
    let firstResolve: ((value: {
      isValid: true
      inputUrl: string
      directUrl?: string
      webvpnUrl?: string
    }) => void) | undefined

    const view = await renderRdPageWithControlledResolution({
      initialUrl: '/rd?mode=3&url=https://first.example.com',
      resolveRdUrls: (url: string) => {
        if (url === 'https://first.example.com') {
          return new Promise((resolve) => {
            firstResolve = resolve
          })
        }

        return Promise.resolve({
          isValid: true,
          inputUrl: url,
          directUrl: url,
          webvpnUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/second',
        })
      },
    })

    history.replaceState({}, '', '/rd?mode=1&url=https://second.example.com&time1=1')
    await Promise.resolve()

    expect(await view.findByText(/Prefer direct access|默认直接访问/i)).toBeTruthy()
    expect(view.getByText('https://second.example.com')).toBeTruthy()
    expect(view.queryByText('https://first.example.com')).toBeNull()

    if (firstResolve) {
      firstResolve({
        isValid: true,
        inputUrl: 'https://first.example.com',
        directUrl: 'https://first.example.com',
        webvpnUrl: 'https://webvpn.zju.edu.cn/https/mockcipher/first',
      })
    }
    await Promise.resolve()

    expect(view.getByText('https://second.example.com')).toBeTruthy()
    expect(view.queryByText('https://first.example.com')).toBeNull()
  })
})
