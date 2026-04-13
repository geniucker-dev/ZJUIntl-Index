import type { SiteData, Theme, Locale } from '../../types'
import type { HomepageViewModel, LocalizedText } from './types'

function getLocaleToggleLabel(locale: Locale): LocalizedText {
  return locale === 'en'
    ? { zh: '中文', en: '中文' }
    : { zh: 'EN', en: 'EN' }
}

function getThemeToggleLabel(theme: Theme): LocalizedText {
  return theme === 'light'
    ? { zh: '深色', en: 'Dark' }
    : { zh: '浅色', en: 'Light' }
}

export function buildHomepageModel(options: {
  data: SiteData
  locale: Locale
  theme: Theme
  query: string
  selectedEngineId: string
  isAboutOpen: boolean
}): HomepageViewModel {
  const { data, locale, theme, query, selectedEngineId, isAboutOpen } = options

  return {
    branding: {
      title: data.site.title,
      subtitle: data.site.subtitle,
      spotlights: data.site.spotlights ?? (data.site.spotlight ? [data.site.spotlight] : undefined),
    },
    utilityControls: data.utility.map((control) => ({
      id: control.kind,
      kind: control.kind,
      label:
        control.kind === 'localeToggle'
          ? getLocaleToggleLabel(locale)
          : control.kind === 'themeToggle'
            ? getThemeToggleLabel(theme)
            : control.label,
      ariaLabel: control.ariaLabel ?? control.label,
      active: control.kind === 'themeToggle' ? theme === 'dark' : undefined,
    })),
    search: {
      label: { zh: '搜索', en: 'Search' },
      engineLabel: { zh: '搜索引擎', en: 'Search engine' },
      placeholder: {
        zh: '点击左侧切换搜索引擎～',
        en: 'Choose an engine and search…',
      },
      submitLabel: { zh: 'GO', en: 'GO' },
      query,
      currentEngineId: selectedEngineId,
      engines: data.searchEngines.map((engine) => ({
        id: engine.id,
        label: engine.label,
        iconUrl: engine.iconUrl,
      })),
    },
    sections: data.sections.map((section) => ({
      id: section.id,
      title: section.title,
      links: section.links.map((link) => ({
        id: link.id,
        label: link.label,
        url: link.url,
        helpText: link.help,
      })),
    })),
    about: {
      title: data.about.title,
      body: data.about.body,
      feedback: data.about.feedback,
      supportingLinks: data.about.links,
    },
    footerText: data.site.footer,
    locale,
    theme,
    isAboutOpen,
  }
}
