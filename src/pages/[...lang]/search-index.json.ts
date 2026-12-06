import type { APIRoute } from "astro"
import { localeFromParam } from "@/i18n/config"
import { getCatalog } from "@/lib/catalog"
import { localePaths } from "@/lib/localePaths"
import type { SearchEntry } from "@/lib/search/filterRecipes"
import { recipePath, slugify } from "@/lib/utils/slug"
import { totalMinutes } from "@/lib/utils/time"

export const prerender = true

// One index per language: /search-index.json (English), /es/search-index.json, /nl/search-index.json.
export const getStaticPaths = () => localePaths(() => [{ params: {} }])

export const GET: APIRoute = async ({ params }) => {
  const { recipes } = await getCatalog(localeFromParam(params.lang))
  const index: SearchEntry[] = recipes.map((recipe) => ({
    id: recipe.id,
    name: recipe.name,
    slug: slugify(recipe.name),
    path: recipePath(recipe),
    cuisine: recipe.cuisine,
    tags: recipe.tags,
    mealType: recipe.mealType,
    difficulty: recipe.difficulty,
    image: recipe.image,
    totalMinutes: totalMinutes(recipe),
  }))
  return new Response(JSON.stringify(index), {
    headers: { "Content-Type": "application/json" },
  })
}
