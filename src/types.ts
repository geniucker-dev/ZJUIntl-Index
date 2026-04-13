export type Locale = 'zh' | 'en'
export type Theme = 'light' | 'dark'

export interface LocalizedText {
  zh: string
  en: string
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

export interface AboutParagraphBlock {
  type: 'paragraph'
  content: LocalizedText
}

export interface AboutLinkBlock extends SupportingLink {
  type: 'link'
}

export type AboutBlock = AboutParagraphBlock | AboutLinkBlock

export interface AboutContent {
  title: LocalizedText
  blocks: AboutBlock[]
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
  sections: SiteSection[]
}
