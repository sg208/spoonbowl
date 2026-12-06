import { describe, expect, it } from "vitest"
import { LOCALES } from "@/i18n/config"
import { UI, t, tCount, tParts } from "@/i18n/ui"

// {xLower} and {cuisinePhrase} are derived forms of {x} that a language may need instead.
const placeholders = (text: string): string[] =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((match) => (match[1] ?? "").replace(/Lower$/, "").replace("cuisinePhrase", "cuisine"))
    .sort()

const englishKeys = Object.keys(UI.en)

describe("UI strings", () => {
  it.each(LOCALES)("%s has every key English has, and no extras", (locale) => {
    expect(Object.keys(UI[locale]).sort()).toEqual([...englishKeys].sort())
  })

  it.each(LOCALES)("%s has no empty strings", (locale) => {
    const empty = Object.entries(UI[locale]).filter(([, value]) => value.trim() === "")
    expect(empty).toEqual([])
  })

  it.each(["es", "nl"] as const)("%s keeps the same {placeholders} as English", (locale) => {
    const mismatched = englishKeys.filter(
      (key) =>
        placeholders(UI[locale][key as keyof typeof UI.en]).join() !==
        placeholders(UI.en[key as keyof typeof UI.en]).join()
    )
    expect(mismatched).toEqual([])
  })

  it("has a matching .other for every .one", () => {
    const missing = englishKeys.filter(
      (key) => key.endsWith(".one") && !(key.replace(/\.one$/, ".other") in UI.en)
    )
    expect(missing).toEqual([])
  })

  it("keeps prose free of em dashes", () => {
    const offenders = LOCALES.flatMap((locale) =>
      Object.entries(UI[locale])
        .filter(([, value]) => value.includes("—"))
        .map(([key]) => `${locale}:${key}`)
    )
    expect(offenders).toEqual([])
  })
})

describe("t", () => {
  it("fills {placeholders}", () => {
    expect(t("en", "hero.caption", { minutes: 35, servings: 4 })).toBe("35 min · serves 4")
    expect(t("nl", "hero.caption", { minutes: 35, servings: 4 })).toContain("35")
  })

  it("throws on a missing placeholder value rather than printing {braces}", () => {
    expect(() => t("en", "hero.caption", { minutes: 35 })).toThrow(/servings/)
  })
})

describe("tCount", () => {
  it("picks singular and plural", () => {
    expect(tCount("en", "recipes", 1)).toBe("1 recipe")
    expect(tCount("en", "recipes", 2)).toBe("2 recipes")
    expect(tCount("es", "recipes", 1)).toBe("1 receta")
    expect(tCount("nl", "recipes", 0)).toBe("0 recepten")
  })
})

describe("tParts", () => {
  it("splits a sentence around a slot so a link can sit inside it", () => {
    const [before, after] = tParts("en", "how.intro", "recipe")
    expect(before).toContain("Here is")
    expect(after).toBe(".")
  })
})
