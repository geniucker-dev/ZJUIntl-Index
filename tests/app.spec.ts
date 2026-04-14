import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { navigateTo } from '../src/lib/navigation'
import App from '../src/App.vue'

vi.mock('../src/lib/navigation', () => ({
  navigateTo: vi.fn()
}))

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
