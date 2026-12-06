import { LOCALES, localeToParam, type Locale } from "@/i18n/config"

interface PathEntry {
  params: Record<string, string | undefined>
  props?: object
}

// Astro builds a page once per entry. Every page lives under the optional [...lang] segment, so
// English entries leave `lang` empty and Spanish and Dutch fill it in.
export const localePaths = async <Entry extends PathEntry>(
  build: (locale: Locale) => Promise<Entry[]> | Entry[]
): Promise<{ params: Entry["params"] & { lang: string | undefined }; props: object }[]> => {
  const perLocale = await Promise.all(
    LOCALES.map(async (locale) => {
      const entries = await build(locale)
      return entries.map((entry) => ({
        params: { ...entry.params, lang: localeToParam(locale) },
        props: { ...entry.props, locale },
      }))
    })
  )
  return perLocale.flat()
}
