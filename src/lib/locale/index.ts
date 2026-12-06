import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { setDirection, type Direction, type DirRoot } from '../direction'
import { enCatalog, faCatalog } from './catalogs'

export { toLatinDigits, toPersianDigits } from './digits'
export { enCatalog, faCatalog } from './catalogs'

export type Language = 'fa' | 'en'

type LangRoot = { lang: string }
type TitleRoot = { title: string }

export type LocaleOptions = {
  language?: Language
  dirRoot?: DirRoot
  langRoot?: LangRoot
  titleRoot?: TitleRoot
}

const DEFAULT_DIRECTION: Record<Language, Direction> = {
  fa: 'rtl',
  en: 'ltr',
}

function isLanguage(value: string | undefined): value is Language {
  return value === 'fa' || value === 'en'
}

function applyLanguageSideEffects(
  language: Language,
  options: Pick<LocaleOptions, 'dirRoot' | 'langRoot' | 'titleRoot'> = {},
): void {
  const dirRoot =
    options.dirRoot ??
    (typeof document !== 'undefined' ? document.documentElement : undefined)
  if (dirRoot) {
    setDirection(DEFAULT_DIRECTION[language], dirRoot)
  }

  const langRoot =
    options.langRoot ??
    (typeof document !== 'undefined' ? document.documentElement : undefined)
  if (langRoot) {
    langRoot.lang = language
  }

  const titleRoot =
    options.titleRoot ?? (typeof document !== 'undefined' ? document : undefined)
  if (titleRoot) {
    titleRoot.title = i18n.t('pwa.name')
  }
}

export function initLocale(options: LocaleOptions = {}): void {
  const language = options.language ?? 'fa'

  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({
      lng: language,
      fallbackLng: 'en',
      resources: {
        en: { translation: enCatalog },
        fa: { translation: faCatalog },
      },
      interpolation: { escapeValue: false },
    })
  } else {
    void i18n.changeLanguage(language)
  }

  applyLanguageSideEffects(language, options)
}

export function setLanguage(
  language: Language,
  options: Pick<LocaleOptions, 'dirRoot' | 'langRoot' | 'titleRoot'> = {},
): void {
  if (!i18n.isInitialized) {
    initLocale({ language, ...options })
    return
  }

  void i18n.changeLanguage(language)
  applyLanguageSideEffects(language, options)
}

export function getLanguage(): Language {
  const language = i18n.resolvedLanguage ?? i18n.language
  if (!isLanguage(language)) {
    throw new Error(`Unexpected language: ${JSON.stringify(language)}`)
  }
  return language
}

export function t(key: string): string {
  return i18n.t(key)
}

const DISPLAY_LOCALE: Record<Language, string> = {
  fa: 'fa-IR',
  en: 'en',
}

function displayFormatOptions(
  language: Language,
  base: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormatOptions {
  if (language === 'fa') {
    return { ...base, calendar: 'persian', numberingSystem: 'arabext' }
  }
  return base
}

/** Civil-day Next action *when* for display (UTC midnight storage). */
export function formatNextActionWhen(date: Date): string {
  const language = getLanguage()
  return new Intl.DateTimeFormat(
    DISPLAY_LOCALE[language],
    displayFormatOptions(language, {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }),
  ).format(date)
}

/** Activity occurredAt (local wall time) for display. */
export function formatOccurredAt(date: Date): string {
  const language = getLanguage()
  return new Intl.DateTimeFormat(
    DISPLAY_LOCALE[language],
    displayFormatOptions(language, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
  ).format(date)
}
