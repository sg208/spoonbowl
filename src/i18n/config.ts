export const LOCALES = ["en", "es", "nl"] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "en"

// Each language names itself, so a reader can find theirs even when the page is in another one.
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  es: "Español",
  nl: "Nederlands",
}

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.some((locale) => locale === value)

// English lives at the root, so its route param is empty.
export const localeFromParam = (param: string | undefined): Locale => {
  if (param === undefined) return DEFAULT_LOCALE
  if (isLocale(param)) return param
  throw new Error(`Unsupported locale "${param}"`)
}

export const localeToParam = (locale: Locale): string | undefined =>
  locale === DEFAULT_LOCALE ? undefined : locale

const prefixFor = (locale: Locale): string => (locale === DEFAULT_LOCALE ? "" : `/${locale}`)

export const localizePath = (path: string, locale: Locale): string => `${prefixFor(locale)}${path}`

export const splitLocale = (path: string): { locale: Locale; path: string } => {
  const [, first = "", ...rest] = path.split("/")
  if (isLocale(first) && first !== DEFAULT_LOCALE) {
    return { locale: first, path: `/${rest.join("/")}` }
  }
  return { locale: DEFAULT_LOCALE, path }
}

export const alternatePaths = (path: string): Record<Locale, string> => {
  const { path: barePath } = splitLocale(path)
  return {
    en: localizePath(barePath, "en"),
    es: localizePath(barePath, "es"),
    nl: localizePath(barePath, "nl"),
  }
}

// The legal pages and About are written once, in English, and not translated (a legal text needs
// a lawyer, not a machine). They get no hreflang and the language switch sends readers home.
const ENGLISH_ONLY_PATHS = [
  "/about/",
  "/privacy/",
  "/terms/",
  "/disclaimer/",
  "/accessibility/",
  "/404/",
]

export const isEnglishOnly = (path: string): boolean => ENGLISH_ONLY_PATHS.includes(path)
