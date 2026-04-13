import { describe, expect, it } from 'vitest'
import { siteData } from '../src/content'
import { validateSiteData } from '../src/content/validateSiteData'

describe('site data validation', () => {
  it('accepts the shipped site data fixture', () => {
    expect(() => validateSiteData(siteData)).not.toThrow()
  })

  it('rejects missing locales', () => {
    const invalid = {
      ...structuredClone(siteData),
      site: {
        ...siteData.site,
        title: {
          en: siteData.site.title.en,
        },
      },
    }

    expect(() => validateSiteData(invalid)).toThrow(/Invalid site data/i)
  })

  it('rejects duplicate ids', () => {
    const invalid = structuredClone(siteData)
    invalid.sections[1].id = invalid.sections[0].id

    expect(() => validateSiteData(invalid)).toThrow(/duplicate section ids/i)
  })

  it('rejects search templates without a query placeholder', () => {
    const invalid = structuredClone(siteData)
    invalid.searchEngines[0].template = 'https://example.com'

    expect(() => validateSiteData(invalid)).toThrow(/Invalid site data/i)
  })

  it('rejects malformed about blocks', () => {
    const invalid = structuredClone(siteData)
    invalid.about.blocks[0] = { type: 'paragraph' }

    expect(() => validateSiteData(invalid)).toThrow(/Invalid site data/i)
  })
})
