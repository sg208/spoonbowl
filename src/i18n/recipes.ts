import type { Locale } from "@/i18n/config"
import es from "@/i18n/recipes.es.json"
import nl from "@/i18n/recipes.nl.json"

export interface RecipeText {
  name: string
  ingredients: string[]
  instructions: string[]
}

// Machine translated with AI from the DummyJSON English text, keyed by recipe id.
// One entry per source ingredient and step, so cook mode keeps its order and counts.
export const RECIPE_TEXT: Record<Exclude<Locale, "en">, Record<string, RecipeText>> = { es, nl }
