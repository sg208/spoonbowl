import { describe, expect, it } from "vitest"
import {
  alternatePaths,
  DEFAULT_LOCALE,
  isEnglishOnly,
  isLocale,
  LOCALES,
  localeFromParam,
  localizePath,
  splitLocale,
} from "@/i18n/config"

describe("locales", () => {
  it("offers English, Spanish and Dutch with English as the default", () => {
    expect([...LOCALES]).toEqual(["en", "es", "nl"])
    expect(DEFAULT_LOCALE).toBe("en")
  })

  it("recognises only supported locales", () => {
    expect(isLocale("es")).toBe(true)
    expect(isLocale("fr")).toBe(false)
    expect(isLocale(undefined)).toBe(false)
  })

  it("maps a route param to a locale, with no param meaning English", () => {
    expect(localeFromParam(undefined)).toBe("en")
    expect(localeFromParam("nl")).toBe("nl")
    expect(() => localeFromParam("fr")).toThrow(/fr/)
  })
})

describe("localizePath", () => {
  it("leaves English paths unprefixed", () => {
    expect(localizePath("/recipes/tags/", "en")).toBe("/recipes/tags/")
    expect(localizePath("/", "en")).toBe("/")
  })

  it("prefixes Spanish and Dutch paths", () => {
    expect(localizePath("/recipes/tags/", "es")).toBe("/es/recipes/tags/")
    expect(localizePath("/", "nl")).toBe("/nl/")
  })
})

describe("splitLocale", () => {
  it("reads the locale back out of a path", () => {
    expect(splitLocale("/es/recipe/1/x/")).toEqual({ locale: "es", path: "/recipe/1/x/" })
    expect(splitLocale("/nl/")).toEqual({ locale: "nl", path: "/" })
    expect(splitLocale("/recipes/tags/")).toEqual({ locale: "en", path: "/recipes/tags/" })
  })

  it("does not mistake a path that merely starts with the letters", () => {
    expect(splitLocale("/nlx/")).toEqual({ locale: "en", path: "/nlx/" })
  })
})

describe("alternatePaths", () => {
  it("gives the same page in every language", () => {
    expect(alternatePaths("/es/recipes/cuisines/")).toEqual({
      en: "/recipes/cuisines/",
      es: "/es/recipes/cuisines/",
      nl: "/nl/recipes/cuisines/",
    })
  })
})

describe("isEnglishOnly", () => {
  it("flags the legal pages and About, and nothing translated", () => {
    expect(isEnglishOnly("/privacy/")).toBe(true)
    expect(isEnglishOnly("/about/")).toBe(true)
    expect(isEnglishOnly("/recipes/tags/")).toBe(false)
    expect(isEnglishOnly("/es/")).toBe(false)
  })
})
