import { describe, expect, it } from "vitest"
import {
  DEFAULT_LOCALE as DIST_DEFAULT,
  FOOTER_AI_NOTES,
  LOCALES as DIST_LOCALES,
  RECIPE_AI_NOTES,
  REPO_LABELS,
} from "../../scripts/dist-locales.mjs"
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config"
import { UI } from "@/i18n/ui"

// scripts/check-dist.mjs is plain JS and cannot import the app's strings, so it keeps its own
// copy. These tests fail the moment the copy and the app drift apart.
describe("check-dist language contract", () => {
  it("knows the same languages as the app", () => {
    expect(DIST_LOCALES).toEqual([...LOCALES])
    expect(DIST_DEFAULT).toBe(DEFAULT_LOCALE)
  })

  it.each(LOCALES)("%s: repo link label matches the footer", (locale) => {
    expect(REPO_LABELS[locale]).toBe(UI[locale]["footer.github"])
  })

  it.each(LOCALES)("%s: footer carries the AI translation note", (locale) => {
    expect(UI[locale]["footer.translation"]).toContain(FOOTER_AI_NOTES[locale])
  })

  it.each(["es", "nl"] as const)("%s: recipe pages carry the AI translation note", (locale) => {
    expect(UI[locale]["recipe.translated"]).toContain(RECIPE_AI_NOTES[locale])
  })
})
