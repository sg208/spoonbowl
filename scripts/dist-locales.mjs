// What check-dist expects from each language. src/i18n/dist-contract.test.ts keeps these in step
// with src/i18n, so a changed UI string cannot quietly break the post-build gate.
export const LOCALES = ["en", "es", "nl"]
export const DEFAULT_LOCALE = "en"

export const REPO_LABELS = {
  en: "Source code on GitHub (opens in a new tab)",
  es: "Código fuente en GitHub (se abre en una pestaña nueva)",
  nl: "Broncode op GitHub (opent in een nieuw tabblad)",
}

// The honest AI label must be in every footer, and on every recipe page outside English.
export const FOOTER_AI_NOTES = {
  en: "translated with AI",
  es: "traducido con IA",
  nl: "vertaald met AI",
}
export const RECIPE_AI_NOTES = { es: "traducida con IA", nl: "vertaald met AI" }

export const prefixFor = (locale) => (locale === DEFAULT_LOCALE ? "" : `${locale}/`)
