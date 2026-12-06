export interface SearchEntry {
  id: number
  name: string
  slug: string
  path: string
  cuisine: string
  tags: string[]
  mealType: string[]
  difficulty: string
  image: string
  totalMinutes: number
}

export const DEFAULT_LIMIT = 8

// "Clásica" and "clasica" should find each other, so compare with accents folded away.
const fold = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

export const filterRecipes = (
  index: SearchEntry[],
  query: string,
  limit = DEFAULT_LIMIT
): SearchEntry[] => {
  const needle = fold(query.trim())
  if (!needle) return []
  const prefixMatches: SearchEntry[] = []
  const otherMatches: SearchEntry[] = []
  for (const entry of index) {
    const name = fold(entry.name)
    if (name.startsWith(needle)) prefixMatches.push(entry)
    else if (
      name.includes(needle) ||
      fold(entry.cuisine).includes(needle) ||
      entry.tags.some((tag) => fold(tag).includes(needle))
    )
      otherMatches.push(entry)
  }
  return [...prefixMatches, ...otherMatches].slice(0, limit)
}
