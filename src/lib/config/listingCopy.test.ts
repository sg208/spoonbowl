import { describe, expect, it } from "vitest"
import {
  getCuisineDescription,
  getDifficultyDescription,
  getMealTypeDescription,
  getTagDescription,
} from "@/lib/config/listingCopy"

describe("getTagDescription", () => {
  it("describes cuisine tags", () => {
    expect(getTagDescription("Italian")).toBe(
      "Italian dishes, with the ingredients and steps for each."
    )
  })

  it("describes meal-type tags", () => {
    expect(getTagDescription("Side dish")).toBe("Side dish recipes you can cook from.")
  })

  it("describes diet tags", () => {
    expect(getTagDescription("Vegan")).toBe("Vegan recipes, each with its full ingredient list.")
  })

  it("falls back for unknown tags", () => {
    expect(getTagDescription("Pizza")).toBe("Recipes tagged pizza.")
  })
})

describe("getMealTypeDescription", () => {
  it("returns the written copy for a known meal type", () => {
    expect(getMealTypeDescription("Dessert")).toBe(
      "Cakes, puddings and other things with sugar in them."
    )
  })

  it("falls back for an unknown meal type", () => {
    expect(getMealTypeDescription("Elevenses")).toBe(
      "Elevenses recipes, with the ingredients and steps for each."
    )
  })
})

describe("listing copy voice", () => {
  const MARKETING_WORDS =
    /discover|delicious|indulge|irresistible|elevate|curated|perfect|inspiration|—/i
  const samples = [
    ...[
      "Italian",
      "Asian",
      "Mexican",
      "Mediterranean",
      "Japanese",
      "Indian",
      "Thai",
      "Klingon",
    ].map((cuisine) => getCuisineDescription(cuisine)),
    ...["Easy", "Medium", "Hard", "Legendary"].map((difficulty) =>
      getDifficultyDescription(difficulty)
    ),
    ...[
      "Breakfast",
      "Lunch",
      "Dinner",
      "Brunch",
      "Snack",
      "Dessert",
      "Appetizer",
      "Side dish",
      "Main course",
      "Street food",
      "Elevenses",
    ].map((mealType) => getMealTypeDescription(mealType)),
    ...["Italian", "Side dish", "Vegan", "Pizza"].map((tag) => getTagDescription(tag)),
  ]

  it.each(samples)("reads plainly: %s", (description) => {
    expect(description).not.toMatch(MARKETING_WORDS)
  })
})

describe("listing copy in other languages", () => {
  it("uses the written Spanish and Dutch copy where it exists", () => {
    expect(getCuisineDescription("Italian", "es")).toBe(
      "Pasta, pizza y las salsas de cocción lenta que las acompañan."
    )
    expect(getDifficultyDescription("Easy", "nl")).toBe(
      "Weinig voorbereiding, weinig technieken en moeilijk om mis te gaan."
    )
    expect(getMealTypeDescription("Side Dish", "es")).toBe(
      "Guarniciones para acompañar un plato principal."
    )
  })

  it("falls back to a plain sentence in the reader's language", () => {
    expect(getCuisineDescription("Korean", "es")).toBe(
      "Recetas de cocina coreana, con ingredientes, pasos y nutrición de cada una."
    )
    expect(getCuisineDescription("Korean", "nl")).toContain("Koreaanse keuken")
    expect(getTagDescription("Pizza", "nl")).toBe("Recepten met het label pizza.")
  })

  it("keeps the same plain voice (no marketing words, no em dashes)", () => {
    const MARKETING = /descubre|delicios|irresistible|ontdek|heerlijk|—/i
    const samples = (["es", "nl"] as const).flatMap((locale) => [
      getCuisineDescription("Korean", locale),
      getDifficultyDescription("Hard", locale),
      getMealTypeDescription("Brunch", locale),
      getTagDescription("Vegetarian", locale),
      getTagDescription("Quick", locale),
    ])
    samples.forEach((sample) => expect(sample).not.toMatch(MARKETING))
  })
})
