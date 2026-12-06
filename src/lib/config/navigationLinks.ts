import { localizePath, type Locale } from "@/i18n/config"
import type { UiKey } from "@/i18n/ui"

interface NavLink {
  to: string
  labelKey: UiKey
}

const browse: NavLink[] = [
  { to: "/", labelKey: "nav.recipes" },
  { to: "/recipes/tags/", labelKey: "nav.categories" },
  { to: "/recipes/meal-types/", labelKey: "nav.mealTypes" },
  { to: "/recipes/cuisines/", labelKey: "nav.cuisines" },
  { to: "/recipes/difficulties/", labelKey: "nav.difficulties" },
]

// Legal and about pages are written once, in English, so these links never get a language prefix.
const site: NavLink[] = [
  { to: "/about/", labelKey: "info.about" },
  { to: "/privacy/", labelKey: "info.privacy" },
  { to: "/terms/", labelKey: "info.terms" },
  { to: "/disclaimer/", labelKey: "info.disclaimer" },
  { to: "/accessibility/", labelKey: "info.accessibility" },
]

export const getBrowseLinks = (locale: Locale): NavLink[] =>
  browse.map((link) => ({ ...link, to: localizePath(link.to, locale) }))

export const getSiteLinks = (): NavLink[] => site
