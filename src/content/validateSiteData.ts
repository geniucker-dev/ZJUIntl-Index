import Ajv2020 from 'ajv/dist/2020'
import schema from './site-data.schema.json'
import type { SiteData } from '../types'

const ajv = new Ajv2020({ allErrors: true, strict: false })
const validator = ajv.compile<SiteData>(schema)

export function validateSiteData(data: unknown): asserts data is SiteData {
  if (!validator(data)) {
    const issues = (validator.errors ?? [])
      .map((error) => `${error.instancePath || '/'} ${error.message ?? 'is invalid'}`.trim())
      .join('; ')
    throw new Error(`Invalid site data: ${issues}`)
  }

  const siteData = data as SiteData

  assertUniqueIds(siteData.searchEngines.map((engine) => engine.id), 'search engine ids')
  assertUniqueIds(siteData.sections.map((section) => section.id), 'section ids')

  siteData.searchEngines.forEach((engine) => {
    if (!engine.template.includes('{query}')) {
      throw new Error(`Invalid site data: engine ${engine.id} is missing {query}`)
    }
    assertUrlOrAssetPath(engine.iconUrl, `search engine icon ${engine.id}`)
  })

  siteData.sections.forEach((section) => {
    assertUniqueIds(section.links.map((link) => link.id), `link ids in section ${section.id}`)
    section.links.forEach((link) => {
      assertUrl(link.url, `link ${section.id}/${link.id}`)
    })
  })

  siteData.about.blocks.forEach((block, index) => {
    if (block.type === 'link') {
      assertUrl(block.url, `about link ${block.id}`)
      return
    }

    if (block.type !== 'paragraph') {
      throw new Error(`Invalid site data: about block ${index} has an invalid type`)
    }
  })
}

function assertUniqueIds(ids: string[], label: string): void {
  const seen = new Set<string>()
  ids.forEach((id) => {
    if (seen.has(id)) {
      throw new Error(`Invalid site data: duplicate ${label} entry '${id}'`)
    }
    seen.add(id)
  })
}

function assertUrl(value: string, label: string): void {
  if (value.startsWith('mailto:')) {
    return
  }

  try {
    new URL(value)
  } catch {
    throw new Error(`Invalid site data: ${label} has an invalid url`)
  }
}

function assertUrlOrAssetPath(value: string, label: string): void {
  if (value.startsWith('data:image/')) {
    return
  }

  try {
    new URL(value, 'https://example.com')
  } catch {
    throw new Error(`Invalid site data: ${label} has an invalid iconUrl`)
  }
}
