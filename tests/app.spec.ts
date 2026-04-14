import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { navigateTo } from '../src/lib/navigation'
import App from '../src/App.vue'

vi.mock('../src/lib/navigation', async () => {
  const actual = await vi.importActual<typeof import('../src/lib/navigation')>('../src/lib/navigation')
  return {
    ...actual,
    navigateTo: vi.fn()
  }
})

afterEach(() => {
  vi.resetModules()
  vi.doUnmock('../src/content')
})

describe('App', () => {
  it('renders utility controls and opens about via deep link', async () => {
    window.history.replaceState({}, '', '/#about')
    const { findByRole, getByRole } = render(App)

    expect(getByRole('button', { name: /open about panel|打开关于面板/i })).toBeTruthy()
    expect(await findByRole('heading', { name: /about this site|关于本站/i })).toBeTruthy()
  })

  it('switches locale and keeps accessible help text path', async () => {
    const { container, getByRole, getByText } = render(App)

    expect(getByText('ZJUIntl Index')).toBeTruthy()
    await fireEvent.click(getByRole('button', { name: /switch display language|切换显示语言/i }))
    expect(getByText('ZJUIntl Index')).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
    expect(container.querySelectorAll('a[title]').length).toBeGreaterThan(0)
  })

  it('renders the rd page on /rd', async () => {
    window.history.replaceState({}, '', '/rd?mode=3&url=https://example.com')
    const { findByRole, queryByRole } = render(App)

    expect(await findByRole('heading', { name: /smart redirect|智能跳转/i })).toBeTruthy()
    expect(queryByRole('searchbox')).toBeNull()
  })

  it('updates the rendered route when history.pushState changes pathname', async () => {
    const { findByRole, queryByRole } = render(App)

    history.pushState({}, '', '/rd?mode=3&url=https://example.com')

    expect(await findByRole('heading', { name: /smart redirect|智能跳转/i })).toBeTruthy()
    expect(queryByRole('searchbox')).toBeNull()
  })

  it('updates the rendered route when history.replaceState changes pathname', async () => {
    const { findByRole, queryByRole } = render(App)

    history.replaceState({}, '', '/missing')

    expect(await findByRole('heading', { name: '404' })).toBeTruthy()
    expect(queryByRole('searchbox')).toBeNull()
  })

  it('still renders the rd page when homepage content loading fails', async () => {
    vi.doMock('../src/content', () => ({
      loadSiteData: vi.fn(() => {
        throw new Error('bad homepage content')
      }),
    }))

    const { default: MockedApp } = await import('../src/App.vue')
    window.history.replaceState({}, '', '/rd?mode=3&url=https://example.com')
    const { findByRole, queryByRole } = render(MockedApp)

    expect(await findByRole('heading', { name: /smart redirect|智能跳转/i })).toBeTruthy()
    expect(queryByRole('searchbox')).toBeNull()
  })

  it('keeps rd network detection visible even without a url parameter', async () => {
    window.history.replaceState({}, '', '/rd')
    const { findByRole } = render(App)

    expect(await findByRole('heading', { name: /smart redirect|智能跳转/i })).toBeTruthy()
    expect(await findByRole('heading', { name: /network detection|网络检测/i })).toBeTruthy()
  })

  it('renders 404 for invalid rd subpaths instead of the homepage', async () => {
    window.history.replaceState({}, '', '/rd/example')
    const { findByRole, queryByRole } = render(App)

    expect(await findByRole('heading', { name: '404' })).toBeTruthy()
    expect(queryByRole('searchbox')).toBeNull()
    expect(queryByRole('heading', { name: /smart redirect|智能跳转/i })).toBeNull()
  })

  it('renders 404 for unknown paths', async () => {
    window.history.replaceState({}, '', '/missing')
    const { findByRole, queryByRole } = render(App)

    expect(await findByRole('heading', { name: '404' })).toBeTruthy()
    expect(queryByRole('searchbox')).toBeNull()
  })

  it('prevents navigation on empty search and leaves focus in input', async () => {
    const { getByRole } = render(App)
    const input = getByRole('searchbox') as HTMLInputElement
    const button = getByRole('button', { name: /^go$/i })

    input.focus()
    await fireEvent.update(input, '   ')
    await fireEvent.click(button)

    expect(navigateTo).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(input)
  })
})
