import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config"
import type { Recipe } from "@/lib/api"

// Accents are folded away (Clásica -> clasica) so Spanish and Dutch names stay readable in a URL.
export const slugify = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "")

export const recipePath = (recipe: Pick<Recipe, "id" | "name"> & { locale?: Locale }): string =>
  localizePath(`/recipe/${recipe.id}/${slugify(recipe.name)}/`, recipe.locale ?? DEFAULT_LOCALE)

const hyphenate = (text: string): string => text.toLowerCase().replace(/\s+/g, "-")

export const cuisineToSlug = hyphenate
export const tagToSlug = hyphenate
export const mealTypeToSlug = hyphenate
export const difficultyToSlug = (difficulty: string): string => difficulty.toLowerCase()
