import { describe, expect, it } from "vitest"
import source from "@/lib/__fixtures__/dummyjson-recipes.json"
import { termFor, TERMS } from "@/i18n/terms"

const recipes = source.recipes

const unique = (values: string[]): string[] => [...new Set(values)]

describe("taxonomy terms", () => {
  const cases = [
    ["cuisine", unique(recipes.map((recipe) => recipe.cuisine))],
    ["difficulty", unique(recipes.map((recipe) => recipe.difficulty))],
    ["mealType", unique(recipes.flatMap((recipe) => recipe.mealType))],
    ["tag", unique(recipes.flatMap((recipe) => recipe.tags))],
  ] as const

  it.each(["es", "nl"] as const)("%s translates every term the recipe data uses", (locale) => {
    const missing = cases.flatMap(([kind, names]) =>
      names
        .filter((name) => !(name.toLowerCase() in TERMS[locale][kind]))
        .map((n) => `${kind}:${n}`)
    )
    expect(missing).toEqual([])
  })

  it("returns English names untouched", () => {
    expect(termFor("en", "cuisine", "Italian")).toBe("Italian")
  })

  it("ignores letter case in the source name", () => {
    expect(termFor("es", "mealType", "Side dish")).toBe(termFor("es", "mealType", "Side Dish"))
  })

  it("fails loudly on a term it does not know", () => {
    expect(() => termFor("nl", "tag", "Klingon stew")).toThrow(/Klingon stew/)
  })
})
