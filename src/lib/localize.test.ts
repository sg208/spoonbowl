import { describe, expect, it } from "vitest"
import source from "@/lib/__fixtures__/dummyjson-recipes.json"
import { RecipeSchema } from "@/lib/api"
import { LOCALES } from "@/i18n/config"
import { localizeRecipe } from "@/lib/localize"
import { buildCatalog } from "@/lib/catalog"
import { recipePath } from "@/lib/utils/slug"

const recipes = RecipeSchema.array().parse(source.recipes)
const margherita = recipes[0]!

describe("localizeRecipe", () => {
  it("leaves English text as the source has it", () => {
    const localized = localizeRecipe(margherita, "en")
    expect(localized.name).toBe("Classic Margherita Pizza")
    expect(localized.difficulty).toBe("Easy")
    expect(localized.instructions).toEqual(margherita.instructions)
  })

  it("swaps in Spanish text, terms and keeps the English keys for URLs", () => {
    const localized = localizeRecipe(margherita, "es")
    expect(localized.name).toBe("Pizza Margarita clásica")
    expect(localized.cuisine).toBe("Italiana")
    expect(localized.difficulty).toBe("Fácil")
    expect(localized.cuisineKey).toBe("Italian")
    expect(localized.difficultyKey).toBe("Easy")
    expect(localized.locale).toBe("es")
  })

  it("never changes a figure that is not text (time, servings, calories, rating)", () => {
    for (const locale of LOCALES) {
      const localized = localizeRecipe(margherita, locale)
      expect(localized.prepTimeMinutes).toBe(margherita.prepTimeMinutes)
      expect(localized.cookTimeMinutes).toBe(margherita.cookTimeMinutes)
      expect(localized.servings).toBe(margherita.servings)
      expect(localized.caloriesPerServing).toBe(margherita.caloriesPerServing)
      expect(localized.rating).toBe(margherita.rating)
      expect(localized.image).toBe(margherita.image)
    }
  })

  it("fails the build when a recipe has no translation", () => {
    const stranger = { ...margherita, id: 9999 }
    expect(() => localizeRecipe(stranger, "nl")).toThrow(/9999/)
  })

  it("fails when the translation no longer lines up with the source steps", () => {
    const longer = { ...margherita, instructions: [...margherita.instructions, "One more step."] }
    expect(() => localizeRecipe(longer, "es")).toThrow(/steps/)
  })
})

describe("localized catalog", () => {
  it.each(LOCALES)("%s builds every recipe, listing and slug", (locale) => {
    const catalog = buildCatalog(recipes, locale)
    expect(catalog.recipes).toHaveLength(50)
    expect(catalog.cuisines.map((group) => group.slug)).toContain("italian")
    expect(catalog.difficulties.map((group) => group.slug)).toEqual(["easy", "medium"])
  })

  it("keeps URL slugs in English and sorts names in the reader's language", () => {
    const { mealTypes } = buildCatalog(recipes, "nl")
    expect(mealTypes.find((group) => group.slug === "dinner")?.name).toBe("Avondeten")
    const names = mealTypes.map((group) => group.name)
    expect(names).toEqual([...names].sort((left, right) => left.localeCompare(right, "nl")))
  })

  it("builds localized recipe paths from the translated name", () => {
    const [spanish] = buildCatalog(recipes, "es").recipes
    expect(recipePath(spanish!)).toBe("/es/recipe/1/pizza-margarita-clasica/")
    const [dutch] = buildCatalog(recipes, "nl").recipes
    expect(recipePath(dutch!)).toBe("/nl/recipe/1/klassieke-pizza-margherita/")
  })

  it("gives every recipe a distinct path in every language", () => {
    for (const locale of LOCALES) {
      const paths = buildCatalog(recipes, locale).recipes.map(recipePath)
      expect(new Set(paths).size).toBe(50)
    }
  })
})
