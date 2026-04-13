import denseFixture from './site-data.dense.json'
import reducedFixture from './site-data.reduced.json'
import { validateSiteData } from './validateSiteData'
import type { SiteData } from '../types'

const fixtures = {
  dense: denseFixture,
  reduced: reducedFixture
} as const satisfies Record<string, SiteData>

export type FixtureName = keyof typeof fixtures

export function resolveFixtureName(search = window.location.search): FixtureName {
  const params = new URLSearchParams(search)
  return params.get('fixture') === 'reduced' ? 'reduced' : 'dense'
}

export function loadSiteData(search = window.location.search): { fixture: FixtureName; data: SiteData } {
  const fixture = resolveFixtureName(search)
  const data = fixtures[fixture]
  validateSiteData(data)
  return { fixture, data }
}

export { denseFixture, reducedFixture }
