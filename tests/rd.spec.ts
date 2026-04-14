import { describe, expect, it } from 'vitest'
import {
  getCountdownSeconds,
  getCountdownTarget,
  normalizeRdUrl,
  parseRdQuery,
} from '../src/lib/rd'

describe('rd helpers', () => {
  it('parses query defaults', () => {
    expect(parseRdQuery('', '/rd')).toEqual({
      path: '/rd',
      rawUrl: '',
      normalizedUrl: '',
      mode: 0,
      time1: 1,
      time2: 3,
      hide: 2,
    })
  })

  it('normalizes protocol-less urls', () => {
    expect(normalizeRdUrl('example.com')).toBe('http://example.com')
  })

  it('picks the correct countdown target', () => {
    const urls = {
      isValid: true as const,
      inputUrl: 'https://example.com',
      directUrl: 'https://example.com',
      webvpnUrl: 'https://webvpn.zju.edu.cn/https/ivcipher/path',
    }

    expect(getCountdownTarget(1, false, urls)).toBe(urls.directUrl)
    expect(getCountdownTarget(2, true, urls)).toBe(urls.webvpnUrl)
    expect(getCountdownTarget(0, true, urls)).toBe(urls.directUrl)
    expect(getCountdownTarget(0, false, urls)).toBe(urls.webvpnUrl)
  })

  it('resolves countdown seconds from mode and detection result', () => {
    const query = { time1: 2, time2: 5 }

    expect(getCountdownSeconds(1, query, false)).toBe(2)
    expect(getCountdownSeconds(2, query, true)).toBe(5)
    expect(getCountdownSeconds(0, query, true)).toBe(2)
    expect(getCountdownSeconds(0, query, false)).toBe(5)
  })
})
