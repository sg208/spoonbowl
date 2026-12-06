import type { Locale } from "@/i18n/config"
import { RECIPE_TEXT } from "@/i18n/recipes"
import { termFor } from "@/i18n/terms"
import type { Recipe } from "@/lib/api"

// A recipe as one reader sees it: text in their language, English keys kept for URLs and grouping.
export interface LocalizedRecipe extends Omit<Recipe, "difficulty"> {
  difficulty: string
  difficultyKey: Recipe["difficulty"]
  cuisineKey: string
  tagKeys: string[]
  mealTypeKeys: string[]
  locale: Locale
}

const textFor = (recipe: Recipe, locale: Exclude<Locale, "en">) => {
  const text = RECIPE_TEXT[locale][String(recipe.id)]
  if (!text) throw new Error(`Recipe ${recipe.id} has no ${locale} translation`)
  if (text.ingredients.length !== recipe.ingredients.length) {
    throw new Error(`Recipe ${recipe.id} ${locale} ingredients do not match the source`)
  }
  if (text.instructions.length !== recipe.instructions.length) {
    throw new Error(`Recipe ${recipe.id} ${locale} steps do not match the source`)
  }
  return text
}

export const localizeRecipe = (recipe: Recipe, locale: Locale): LocalizedRecipe => {
  const keys = {
    difficultyKey: recipe.difficulty,
    cuisineKey: recipe.cuisine,
    tagKeys: recipe.tags,
    mealTypeKeys: recipe.mealType,
    locale,
  }
  if (locale === "en") return { ...recipe, ...keys }
  const text = textFor(recipe, locale)
  return {
    ...recipe,
    ...keys,
    name: text.name,
    ingredients: text.ingredients,
    instructions: text.instructions,
    difficulty: termFor(locale, "difficulty", recipe.difficulty),
    cuisine: termFor(locale, "cuisine", recipe.cuisine),
    tags: recipe.tags.map((tag) => termFor(locale, "tag", tag)),
    mealType: recipe.mealType.map((mealType) => termFor(locale, "mealType", mealType)),
  }
}
