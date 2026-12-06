import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/config"
import { termFor, type TermKind } from "@/i18n/terms"
import { fetchAllRecipes, type Recipe } from "@/lib/api"
import { localizeRecipe, type LocalizedRecipe } from "@/lib/localize"
import { cuisineToSlug, difficultyToSlug, mealTypeToSlug, tagToSlug } from "@/lib/utils/slug"

export interface CatalogGroup {
  /** English source name; slugs and copy lookups come from it. */
  key: string
  name: string
  slug: string
  recipes: LocalizedRecipe[]
}

export interface Catalog {
  locale: Locale
  recipes: LocalizedRecipe[]
  byId: Map<number, LocalizedRecipe>
  cuisines: CatalogGroup[]
  tags: CatalogGroup[]
  mealTypes: CatalogGroup[]
  difficulties: CatalogGroup[]
  featured: LocalizedRecipe
}

const FEATURED_RECIPE_ID = 38
const DIFFICULTY_ORDER = ["easy", "medium", "hard"]

// Slugs come from the English key so every language shares one URL per group; only names change.
const groupBy = (
  recipes: LocalizedRecipe[],
  getKeys: (recipe: LocalizedRecipe) => string[],
  toSlug: (key: string) => string,
  kind: TermKind,
  locale: Locale
): CatalogGroup[] => {
  const groups = new Map<string, CatalogGroup>()
  for (const recipe of recipes) {
    for (const key of getKeys(recipe)) {
      const slug = toSlug(key)
      const group = groups.get(slug) ?? {
        key,
        name: termFor(locale, kind, key),
        slug,
        recipes: [],
      }
      if (!group.recipes.includes(recipe)) group.recipes.push(recipe)
      groups.set(slug, group)
    }
  }
  return [...groups.values()].sort((left, right) => left.name.localeCompare(right.name, locale))
}

export const buildCatalog = (sourceRecipes: Recipe[], locale: Locale = DEFAULT_LOCALE): Catalog => {
  const recipes = sourceRecipes.map((recipe) => localizeRecipe(recipe, locale))
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]))
  const featured = byId.get(FEATURED_RECIPE_ID) ?? recipes[0]
  if (!featured) throw new Error("Catalog is empty")
  const difficulties = groupBy(
    recipes,
    (recipe) => [recipe.difficultyKey],
    difficultyToSlug,
    "difficulty",
    locale
  ).sort(
    (left, right) => DIFFICULTY_ORDER.indexOf(left.slug) - DIFFICULTY_ORDER.indexOf(right.slug)
  )
  return {
    locale,
    recipes,
    byId,
    featured,
    difficulties,
    cuisines: groupBy(recipes, (recipe) => [recipe.cuisineKey], cuisineToSlug, "cuisine", locale),
    tags: groupBy(recipes, (recipe) => recipe.tagKeys, tagToSlug, "tag", locale),
    mealTypes: groupBy(
      recipes,
      (recipe) => recipe.mealTypeKeys,
      mealTypeToSlug,
      "mealType",
      locale
    ),
  }
}

const cache: { source?: Promise<Recipe[]>; catalogs: Map<Locale, Promise<Catalog>> } = {
  catalogs: new Map(),
}

// One DummyJSON fetch per build, however many languages ask for a catalogue.
export const getCatalog = (locale: Locale = DEFAULT_LOCALE): Promise<Catalog> => {
  cache.source ??= fetchAllRecipes()
  const source = cache.source
  const existing = cache.catalogs.get(locale)
  if (existing) return existing
  const built = source.then((recipes) => buildCatalog(recipes, locale))
  cache.catalogs.set(locale, built)
  return built
}

export const getAllCatalogs = async (): Promise<Catalog[]> =>
  Promise.all(LOCALES.map((locale) => getCatalog(locale)))
