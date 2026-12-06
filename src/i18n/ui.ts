import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config"
import { en, type UiKey } from "@/i18n/ui.en"
import { es } from "@/i18n/ui.es"
import { nl } from "@/i18n/ui.nl"

export type { UiKey }

export const UI: Record<Locale, Record<UiKey, string>> = { en, es, nl }

type Params = Record<string, string | number>

const fill = (template: string, params: Params, key: string): string =>
  template.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = params[name]
    if (value === undefined) throw new Error(`Missing "${name}" for UI key "${key}"`)
    return String(value)
  })

export const t = (locale: Locale, key: UiKey, params: Params = {}): string =>
  fill(UI[locale][key], params, key)

type PluralBase = {
  [Key in UiKey]: Key extends `${infer Base}.one` ? Base : never
}[UiKey]

// Picks `<base>.one` or `<base>.other` by the language's own plural rules.
export const tCount = (locale: Locale, base: PluralBase, count: number): string => {
  const form = new Intl.PluralRules(locale).select(count) === "one" ? "one" : "other"
  return t(locale, `${base}.${form}` as UiKey, { count })
}

// Splits a sentence around one {slot}, so a link or emphasis can sit inside translated text.
export const tParts = (
  locale: Locale,
  key: UiKey,
  slot: string,
  params: Params = {}
): [before: string, after: string] => {
  const marker = `\u0000${slot}\u0000`
  const filled = fill(UI[locale][key].replace(`{${slot}}`, marker), params, key)
  const [before = "", after = ""] = filled.split(marker)
  return [before, after]
}

// Client scripts read the language the server rendered, so the page and its scripts always agree.
export const documentLocale = (): Locale => {
  const lang = document.documentElement.lang
  return isLocale(lang) ? lang : DEFAULT_LOCALE
}
