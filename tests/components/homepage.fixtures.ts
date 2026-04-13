import { siteData } from '../../src/content'
import { buildHomepageModel } from '../../src/components/homepage/model'

export const homepageFixture = buildHomepageModel({
  data: siteData,
  locale: 'en',
  theme: 'light',
  query: 'campus portal',
  selectedEngineId: siteData.searchEngines[2].id,
  isAboutOpen: false,
})

export const homepageFixtureEmptyQuery = buildHomepageModel({
  data: siteData,
  locale: 'en',
  theme: 'light',
  query: '',
  selectedEngineId: siteData.searchEngines[0].id,
  isAboutOpen: false,
})
