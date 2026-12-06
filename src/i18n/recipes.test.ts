import { describe, expect, it } from "vitest"
import source from "@/lib/__fixtures__/dummyjson-recipes.json"
import { RECIPE_TEXT } from "@/i18n/recipes"

describe("recipe translations", () => {
  it.each(["es", "nl"] as const)("%s covers every recipe id", (locale) => {
    const missing = source.recipes.filter((recipe) => !(String(recipe.id) in RECIPE_TEXT[locale]))
    expect(missing.map((recipe) => recipe.id)).toEqual([])
  })

  it.each(["es", "nl"] as const)("%s has no ids the source does not have", (locale) => {
    const sourceIds = new Set(source.recipes.map((recipe) => String(recipe.id)))
    const extra = Object.keys(RECIPE_TEXT[locale]).filter((id) => !sourceIds.has(id))
    expect(extra).toEqual([])
  })

  it.each(["es", "nl"] as const)(
    "%s keeps one line per ingredient and per step, so cook mode lines up",
    (locale) => {
      const mismatched = source.recipes.filter((recipe) => {
        const text = RECIPE_TEXT[locale][String(recipe.id)]
        return (
          text?.ingredients.length !== recipe.ingredients.length ||
          text?.instructions.length !== recipe.instructions.length
        )
      })
      expect(mismatched.map((recipe) => recipe.id)).toEqual([])
    }
  )

  it.each(["es", "nl"] as const)("%s has no empty text and differs from English", (locale) => {
    const problems = source.recipes.flatMap((recipe) => {
      const text = RECIPE_TEXT[locale][String(recipe.id)]
      if (!text) return [`${recipe.id} missing`]
      const lines = [text.name, ...text.ingredients, ...text.instructions]
      const emptyLines = lines.filter((line) => line.trim() === "")
      const isCopy = text.instructions.join() === recipe.instructions.join()
      return [
        ...emptyLines.map(() => `${recipe.id} empty line`),
        ...(isCopy ? [`${recipe.id} copy`] : []),
      ]
    })
    expect(problems).toEqual([])
  })

  it.each(["es", "nl"] as const)(
    "%s keeps every number from the English steps (no invented or lost figures)",
    (locale) => {
      const digits = (lines: string[]): string[] =>
        lines
          .join(" ")
          .match(/\d+(?:[.,]\d+)?/g)
          ?.sort() ?? []
      const drifted = source.recipes.filter((recipe) => {
        const text = RECIPE_TEXT[locale][String(recipe.id)]
        return digits(text?.instructions ?? []).join() !== digits(recipe.instructions).join()
      })
      expect(drifted.map((recipe) => recipe.id)).toEqual([])
    }
  )
})
