export type SupportedLocale = 'zh' | 'en'
export type ThemeMode = 'light' | 'dark'

export interface LocalizedText {
  zh: string
  en: string
}

export interface SearchEngineModel {
  id: string
  label: LocalizedText
  iconUrl: string
}

export interface UtilityControlModel {
  id: string
  kind: 'about' | 'localeToggle' | 'themeToggle'
  label: LocalizedText
  ariaLabel?: LocalizedText
  active?: boolean
}

export interface LinkModel {
  id: string
  label: LocalizedText
  url: string
  helpText?: LocalizedText
}

export interface SectionModel {
  id: string
  title: LocalizedText
  links: LinkModel[]
}

export interface SupportingLinkModel {
  id: string
  label: LocalizedText
  url: string
}

export interface AboutParagraphBlockModel {
  type: 'paragraph'
  content: LocalizedText
}

export interface AboutLinkBlockModel extends SupportingLinkModel {
  type: 'link'
}

export type AboutBlockModel = AboutParagraphBlockModel | AboutLinkBlockModel

export interface AboutModel {
  title: LocalizedText
  blocks: AboutBlockModel[]
}

export interface SearchPanelModel {
  label: LocalizedText
  engineLabel: LocalizedText
  placeholder: LocalizedText
  submitLabel: LocalizedText
  query: string
  currentEngineId: string
  engines: SearchEngineModel[]
}

export interface SiteBrandingModel {
  title: LocalizedText
  subtitle?: LocalizedText
  spotlights?: SupportingLinkModel[]
}

export interface HomepageViewModel {
  branding: SiteBrandingModel
  utilityControls: UtilityControlModel[]
  search: SearchPanelModel
  sections: SectionModel[]
  about: AboutModel
  footerText?: LocalizedText
  locale: SupportedLocale
  theme: ThemeMode
  isAboutOpen: boolean
}
