import { describe, expect, it, vi } from 'vitest'
import * as CryptoES from 'crypto-es'
import {
  fromWebVpnUrl,
  getCountdownSeconds,
  getCountdownTarget,
  isRdPath,
  normalizeRdUrl,
  parseRdQuery,
  resolveRdUrls,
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

  it('restores query and fragment from a webvpn url', async () => {
    await expect(
      fromWebVpnUrl(
        'https://webvpn.zju.edu.cn/https/77726476706e69737468656265737421f5ef4091373c6d1e7d0784/page?a=1&b=2#frag&wrdrecordvisit=1776152101000'
      )
    ).resolves.toBe('https://example.com/page?a=1&b=2#frag')
  })

  it('preserves trailing slash when decoding a webvpn url', async () => {
    await expect(
      fromWebVpnUrl(
        'https://webvpn.zju.edu.cn/https/77726476706e69737468656265737421f5ef4091373c6d1e7d0784/foo/'
      )
    ).resolves.toBe('https://example.com/foo/')
  })

  it('keeps direct access usable when webvpn conversion fails', async () => {
    const aesEncryptSpy = vi.spyOn(CryptoES.AES, 'encrypt').mockImplementation(() => {
      throw new Error('Crypto failed')
    })

    await expect(resolveRdUrls('https://example.com/path?q=1')).resolves.toMatchObject({
      isValid: true,
      directUrl: 'https://example.com/path?q=1',
      webvpnUrl: undefined,
      error: 'Crypto failed',
    })

    aesEncryptSpy.mockRestore()
  })

  it('keeps webvpn access usable when direct-url decoding fails', async () => {
    const aesDecryptSpy = vi.spyOn(CryptoES.AES, 'decrypt').mockImplementation(() => {
      throw new Error('Decode failed')
    })

    const resolved = await resolveRdUrls(
      'https://webvpn.zju.edu.cn/https/77726476706e69737468656265737421f5ef4091373c6d1e7d0784/page'
    )

    expect(resolved).toMatchObject({
      isValid: true,
      webvpnUrl: 'https://webvpn.zju.edu.cn/https/77726476706e69737468656265737421f5ef4091373c6d1e7d0784/page',
      error: 'Decode failed',
    })
    expect(resolved.directUrl).toBeUndefined()

    aesDecryptSpy.mockRestore()
  })

  it('treats only the exact /rd path as valid', () => {
    expect(isRdPath('/rd')).toBe(true)
    expect(isRdPath('/rd/')).toBe(false)
    expect(isRdPath('/rd/example')).toBe(false)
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
