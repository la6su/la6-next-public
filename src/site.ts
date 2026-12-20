export const origin = 'https://example.org'

export const languages = ['en', 'ru'] as const
export type Lang = (typeof languages)[number]

export function localizedPath(path: string, lang: Lang) {
  return lang === 'ru' ? '/ru' + path : path
}

export type RailStep = {
  id: string
  label: Record<Lang, string>
}

export const uiLabels = {
  sections: { en: 'Sections', ru: 'Разделы' },
  siteMenu: { en: 'Site menu', ru: 'Главное меню' },
  closeMenu: { en: 'Close menu', ru: 'Закрыть меню' },
  openCase: { en: 'Open case', ru: 'Открыть кейс' },
}
