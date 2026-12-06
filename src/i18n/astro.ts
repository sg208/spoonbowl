import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config"
import { t, type UiKey } from "@/i18n/ui"

interface HasLocale {
  currentLocale?: string | undefined
}

// Astro works the locale out from the URL prefix, so components need no locale prop.
export const getLocale = (astro: HasLocale): Locale =>
  isLocale(astro.currentLocale) ? astro.currentLocale : DEFAULT_LOCALE

export const useTranslations = (astro: HasLocale) => {
  const locale = getLocale(astro)
  return {
    locale,
    t: (key: UiKey, params?: Record<string, string | number>): string => t(locale, key, params),
  }
}
