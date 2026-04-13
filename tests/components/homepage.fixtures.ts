import { denseFixture, reducedFixture } from '../../src/content'
import { buildHomepageModel } from '../../src/components/homepage/model'

export const denseHomepageFixture = buildHomepageModel({
  data: denseFixture,
  locale: 'en',
  theme: 'light',
  query: 'campus portal',
  selectedEngineId: denseFixture.searchEngines[2].id,
  isAboutOpen: false,
})

export const reducedHomepageFixture = buildHomepageModel({
  data: reducedFixture,
  locale: 'en',
  theme: 'light',
  query: '',
  selectedEngineId: reducedFixture.searchEngines[0].id,
  isAboutOpen: false,
})
