import rawLinksConfig from './config/links.json'
import rawSearchEnginesConfig from './config/search-engines.json'
import rawSiteConfig from './config/site.json'
import { validateSiteData } from './validateSiteData'
import type { SiteData } from '../types'

type SiteConfig = Pick<SiteData, 'site' | 'about'>
type SearchEnginesConfig = Pick<SiteData, 'searchEngines'>
type LinksConfig = Pick<SiteData, 'sections'>

const siteConfig = rawSiteConfig as SiteConfig
const searchEnginesConfig = rawSearchEnginesConfig as SearchEnginesConfig
const linksConfig = rawLinksConfig as LinksConfig

const siteData: SiteData = {
  ...siteConfig,
  ...searchEnginesConfig,
  ...linksConfig,
}

export function loadSiteData(): SiteData {
  validateSiteData(siteData)
  return siteData
}

export { linksConfig, searchEnginesConfig, siteConfig, siteData }
