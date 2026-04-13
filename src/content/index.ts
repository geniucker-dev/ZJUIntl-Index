import linksConfig from './config/links.json'
import siteConfig from './config/site.json'
import { validateSiteData } from './validateSiteData'
import type { SiteData } from '../types'

const siteData = {
  ...siteConfig,
  ...linksConfig,
} satisfies SiteData

export function loadSiteData(): SiteData {
  validateSiteData(siteData)
  return siteData
}

export { linksConfig, siteConfig, siteData }
