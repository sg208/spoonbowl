import { DEFAULT_LOCALE, type Locale } from "@/i18n/config"
import { LISTING_COPY } from "@/i18n/listing-copy"
import { cuisinePhrase, termFor } from "@/i18n/terms"
import { t } from "@/i18n/ui"

const CUISINE_TAGS = new Set([
  "Italian",
  "Mexican",
  "Chinese",
  "Japanese",
  "Indian",
  "Mediterranean",
  "Thai",
  "French",
  "Greek",
  "Korean",
  "Pakistani",
  "Moroccan",
  "American",
  "Turkish",
  "Vietnamese",
  "Lebanese",
  "Spanish",
  "Middle Eastern",
  "Asian",
])
const MEAL_TYPE_TAGS = new Set(Object.keys(LISTING_COPY.en.mealType))
const DIET_TAGS = new Set([
  "Vegetarian",
  "Vegan",
  "Gluten-free",
  "Keto",
  "Paleo",
  "Low-carb",
  "Dairy-free",
  "Nut-free",
])

// Names arrive as the English source key ("Side Dish"); lookups ignore case like the term tables.
const findCopy = (table: Record<string, string>, name: string): string | undefined =>
  Object.entries(table).find(([key]) => key.toLowerCase() === name.toLowerCase())?.[1]

const lower = (text: string, locale: Locale): string => text.toLocaleLowerCase(locale)

export const getCuisineDescription = (cuisine: string, locale: Locale = DEFAULT_LOCALE): string => {
  const written = findCopy(LISTING_COPY[locale].cuisine, cuisine)
  if (written) return written
  const display = termFor(locale, "cuisine", cuisine)
  return t(locale, "listing.copy.cuisine", {
    cuisine: display,
    cuisinePhrase: cuisinePhrase(locale, cuisine),
  })
}

export const getDifficultyDescription = (
  difficulty: string,
  locale: Locale = DEFAULT_LOCALE
): string => {
  const written = findCopy(LISTING_COPY[locale].difficulty, difficulty)
  if (written) return written
  const display = termFor(locale, "difficulty", difficulty)
  return t(locale, "listing.copy.difficulty", {
    difficulty: display,
    difficultyLower: lower(display, locale),
  })
}

export const getMealTypeDescription = (
  mealType: string,
  locale: Locale = DEFAULT_LOCALE
): string => {
  const written = findCopy(LISTING_COPY[locale].mealType, mealType)
  if (written) return written
  const display = termFor(locale, "mealType", mealType)
  return t(locale, "listing.copy.mealType", {
    mealType: display,
    mealTypeLower: lower(display, locale),
  })
}

export const getTagDescription = (tag: string, locale: Locale = DEFAULT_LOCALE): string => {
  const display = termFor(locale, "tag", tag)
  const params = { tag: display, tagLower: lower(display, locale) }
  if (CUISINE_TAGS.has(tag)) return t(locale, "listing.copy.tag.cuisine", params)
  if (MEAL_TYPE_TAGS.has(tag)) return t(locale, "listing.copy.tag.mealType", params)
  if (DIET_TAGS.has(tag)) return t(locale, "listing.copy.tag.diet", params)
  return t(locale, "listing.copy.tag.other", params)
}
