import { DEFAULT_LOCALE, type Locale } from "@/i18n/config"
import { t } from "@/i18n/ui"

export const SITE_NAME = "Spoonbowl"
export const SITE_URL = "https://spoonbowl.engg.app"

export const formatPageTitle = (title: string): string => `${title} | ${SITE_NAME}`

export const formatRecipeTitle = (recipeName: string, locale: Locale = DEFAULT_LOCALE): string =>
  `${t(locale, "recipe.title", { name: recipeName })} | ${SITE_NAME}`

export const toAbsoluteUrl = (path: string): string => new URL(path, SITE_URL).href
