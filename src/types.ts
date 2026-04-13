export type Locale = 'zh' | 'en'
export type Theme = 'light' | 'dark'

export interface LocalizedText {
  zh: string
  en: string
}

export interface UtilityAction {
  kind: 'about' | 'localeToggle' | 'themeToggle'
  label: LocalizedText
  ariaLabel?: LocalizedText
  hash?: string
}

export interface SearchEngine {
  id: string
  label: LocalizedText
  template: string
  iconUrl: string
}

export interface SupportingLink {
  id: string
  label: LocalizedText
  url: string
}

export interface AboutContent {
  title: LocalizedText
  body: LocalizedText[]
  feedback?: LocalizedText
  links?: SupportingLink[]
}

export interface SiteLink {
  id: string
  label: LocalizedText
  url: string
  help?: LocalizedText
}

export interface SiteSection {
  id: string
  title: LocalizedText
  links: SiteLink[]
}

export interface SiteData {
  site: {
    title: LocalizedText
    subtitle: LocalizedText
    footer: LocalizedText
    spotlight?: SupportingLink
    spotlights?: SupportingLink[]
  }
  about: AboutContent
  searchEngines: SearchEngine[]
  utility: UtilityAction[]
  sections: SiteSection[]
}
