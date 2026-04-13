import { describe, expect, it } from 'vitest'
import { denseFixture, reducedFixture } from '../src/content'
import { validateSiteData } from '../src/content/validateSiteData'

describe('site data validation', () => {
  it('accepts both reduced and dense fixtures', () => {
    expect(() => validateSiteData(reducedFixture)).not.toThrow()
    expect(() => validateSiteData(denseFixture)).not.toThrow()
  })

  it('rejects missing locales', () => {
    const invalid = structuredClone(reducedFixture)
    delete invalid.site.title.zh

    expect(() => validateSiteData(invalid)).toThrow(/Invalid site data/i)
  })

  it('rejects duplicate ids', () => {
    const invalid = structuredClone(reducedFixture)
    invalid.sections[1].id = invalid.sections[0].id

    expect(() => validateSiteData(invalid)).toThrow(/duplicate section ids/i)
  })

  it('rejects search templates without a query placeholder', () => {
    const invalid = structuredClone(reducedFixture)
    invalid.searchEngines[0].template = 'https://example.com'

    expect(() => validateSiteData(invalid)).toThrow(/Invalid site data/i)
  })
})
