import type { Locale } from "@/i18n/config"

export type TermKind = "cuisine" | "difficulty" | "mealType" | "tag"
type TermTable = Record<string, string>
type TermSet = Record<TermKind, TermTable>

// [English, Spanish, Dutch]. Keys are matched in lower case.
type Row = readonly [string, string, string]

const CUISINES: Row[] = [
  ["American", "Estadounidense", "Amerikaans"],
  ["Asian", "Asiática", "Aziatisch"],
  ["Brazilian", "Brasileña", "Braziliaans"],
  ["Cocktail", "Cóctel", "Cocktail"],
  ["Greek", "Griega", "Grieks"],
  ["Hawaiian", "Hawaiana", "Hawaiiaans"],
  ["Indian", "India", "Indiaas"],
  ["Italian", "Italiana", "Italiaans"],
  ["Japanese", "Japonesa", "Japans"],
  ["Korean", "Coreana", "Koreaans"],
  ["Lebanese", "Libanesa", "Libanees"],
  ["Mediterranean", "Mediterránea", "Mediterraan"],
  ["Mexican", "Mexicana", "Mexicaans"],
  ["Moroccan", "Marroquí", "Marokkaans"],
  ["Pakistani", "Pakistaní", "Pakistaans"],
  ["Russian", "Rusa", "Russisch"],
  ["Smoothie", "Batido", "Smoothie"],
  ["Spanish", "Española", "Spaans"],
  ["Thai", "Tailandesa", "Thais"],
  ["Turkish", "Turca", "Turks"],
  ["Vietnamese", "Vietnamita", "Vietnamees"],
  ["Chinese", "China", "Chinees"],
  ["French", "Francesa", "Frans"],
  ["Middle Eastern", "De Oriente Medio", "Midden-Oosters"],
]

const DIFFICULTIES: Row[] = [
  ["Easy", "Fácil", "Makkelijk"],
  ["Medium", "Media", "Gemiddeld"],
  ["Hard", "Difícil", "Moeilijk"],
]

const MEAL_TYPES: Row[] = [
  ["Appetizer", "Aperitivo", "Voorgerecht"],
  ["Beverage", "Bebida", "Drankje"],
  ["Breakfast", "Desayuno", "Ontbijt"],
  ["Brunch", "Brunch", "Brunch"],
  ["Dessert", "Postre", "Nagerecht"],
  ["Dinner", "Cena", "Avondeten"],
  ["Lunch", "Almuerzo", "Lunch"],
  ["Main course", "Plato principal", "Hoofdgerecht"],
  ["Side dish", "Guarnición", "Bijgerecht"],
  ["Snack", "Tentempié", "Tussendoortje"],
  ["Snacks", "Tentempiés", "Tussendoortjes"],
  ["Street food", "Comida callejera", "Streetfood"],
]

const TAGS: Row[] = [
  ["Baking", "Repostería", "Bakken"],
  ["Banana", "Plátano", "Banaan"],
  ["Beef", "Ternera", "Rundvlees"],
  ["Bibimbap", "Bibimbap", "Bibimbap"],
  ["Biryani", "Biryani", "Biryani"],
  ["Blueberry", "Arándanos", "Blauwe bessen"],
  ["Borscht", "Borscht", "Borsjt"],
  ["Brigadeiros", "Brigadeiros", "Brigadeiros"],
  ["Bruschetta", "Bruschetta", "Bruschetta"],
  ["Butter chicken", "Pollo a la mantequilla", "Boterkip"],
  ["Caipirinha", "Caipirinha", "Caipirinha"],
  ["Caprese", "Caprese", "Caprese"],
  ["Chicken", "Pollo", "Kip"],
  ["Chicken skewers", "Brochetas de pollo", "Kipspiesjes"],
  ["Chickpea", "Garbanzos", "Kikkererwten"],
  ["Chickpea salad", "Ensalada de garbanzos", "Kikkererwtensalade"],
  ["Coconut", "Coco", "Kokos"],
  ["Cookies", "Galletas", "Koekjes"],
  ["Couscous salad", "Ensalada de cuscús", "Couscoussalade"],
  ["Cuban", "Cubana", "Cubaans"],
  ["Curry", "Curry", "Curry"],
  ["Dosa", "Dosa", "Dosa"],
  ["Elote", "Elote", "Elote"],
  ["Enchiladas", "Enchiladas", "Enchiladas"],
  ["Falafel", "Falafel", "Falafel"],
  ["Grilling", "A la parrilla", "Grillen"],
  ["Karahi", "Karahi", "Karahi"],
  ["Kebabs", "Kebabs", "Kebabs"],
  ["Keema", "Keema", "Keema"],
  ["Lassi", "Lassi", "Lassi"],
  ["Mango", "Mango", "Mango"],
  ["Mango salsa", "Salsa de mango", "Mangosalsa"],
  ["Margherita pizza", "Pizza Margarita", "Pizza margherita"],
  ["Matcha ice cream", "Helado de matcha", "Matcha-ijs"],
  ["Mojito", "Mojito", "Mojito"],
  ["Moussaka", "Musaka", "Moussaka"],
  ["Pasta", "Pasta", "Pasta"],
  ["Patatas bravas", "Patatas bravas", "Patatas bravas"],
  ["Pesto pasta", "Pasta al pesto", "Pestopasta"],
  ["Pineapple", "Piña", "Ananas"],
  ["Pizza", "Pizza", "Pizza"],
  ["Potatoes", "Patatas", "Aardappelen"],
  ["Quick", "Rápido", "Snel"],
  ["Quinoa", "Quinoa", "Quinoa"],
  ["Quinoa salad", "Ensalada de quinoa", "Quinoasalade"],
  ["Ramen", "Ramen", "Ramen"],
  ["Rice", "Arroz", "Rijst"],
  ["Roti", "Roti", "Roti"],
  ["Saag", "Saag", "Saag"],
  ["Salad", "Ensalada", "Salade"],
  ["Salsa", "Salsa", "Salsa"],
  ["Shrimp", "Gambas", "Garnalen"],
  ["Shrimp curry", "Curry de gambas", "Garnalencurry"],
  ["Shrimp stir-fry", "Salteado de gambas", "Roerbak met garnalen"],
  ["Soup", "Sopa", "Soep"],
  ["Spanakopita", "Espanakopita", "Spanakopita"],
  ["Spring rolls", "Rollitos de primavera", "Loempia's"],
  ["Stir-fry", "Salteado", "Roerbak"],
  ["Sushi rolls", "Rollos de sushi", "Sushirolletjes"],
  ["Tagine", "Tajín", "Tajine"],
  ["Teriyaki chicken", "Pollo teriyaki", "Teriyaki-kip"],
  ["Tiramisu", "Tiramisú", "Tiramisu"],
  ["Vegan", "Vegana", "Veganistisch"],
  ["Vegetarian", "Vegetariana", "Vegetarisch"],
  ["Wrap", "Wrap", "Wrap"],
  // Tags that are also cuisines, meal types or other tags share one table.
  ...CUISINES,
  ["Dessert", "Postre", "Nagerecht"],
  ["Main course", "Plato principal", "Hoofdgerecht"],
  ["Street food", "Comida callejera", "Streetfood"],
  ["Gluten-free", "Sin gluten", "Glutenvrij"],
]

const toTable = (rows: Row[], column: 1 | 2): TermTable =>
  Object.fromEntries(rows.map((row) => [row[0].toLowerCase(), row[column]]))

const toTermSet = (column: 1 | 2): TermSet => ({
  cuisine: toTable(CUISINES, column),
  difficulty: toTable(DIFFICULTIES, column),
  mealType: toTable(MEAL_TYPES, column),
  tag: toTable(TAGS, column),
})

export const TERMS: Record<Exclude<Locale, "en">, TermSet> = {
  es: toTermSet(1),
  nl: toTermSet(2),
}

export const termFor = (locale: Locale, kind: TermKind, name: string): string => {
  if (locale === "en") return name
  const term = TERMS[locale][kind][name.toLowerCase()]
  if (term === undefined) throw new Error(`No ${locale} translation for ${kind} "${name}"`)
  return term
}

// Phrases that read after "Recipes" or "More recipes". Spanish and Dutch need a preposition and,
// in Dutch, an inflected adjective, so the term alone ("Italiaans") does not fit a sentence.
const SPANISH_PHRASES: TermTable = { cocktail: "de cócteles", smoothie: "de batidos" }

const DUTCH_PHRASES: TermTable = {
  american: "uit de Amerikaanse keuken",
  asian: "uit de Aziatische keuken",
  brazilian: "uit de Braziliaanse keuken",
  cocktail: "voor cocktails",
  greek: "uit de Griekse keuken",
  hawaiian: "uit de Hawaiiaanse keuken",
  indian: "uit de Indiase keuken",
  italian: "uit de Italiaanse keuken",
  japanese: "uit de Japanse keuken",
  korean: "uit de Koreaanse keuken",
  lebanese: "uit de Libanese keuken",
  mediterranean: "uit de Mediterrane keuken",
  mexican: "uit de Mexicaanse keuken",
  moroccan: "uit de Marokkaanse keuken",
  pakistani: "uit de Pakistaanse keuken",
  russian: "uit de Russische keuken",
  smoothie: "voor smoothies",
  spanish: "uit de Spaanse keuken",
  thai: "uit de Thaise keuken",
  turkish: "uit de Turkse keuken",
  vietnamese: "uit de Vietnamese keuken",
  chinese: "uit de Chinese keuken",
  french: "uit de Franse keuken",
  "middle eastern": "uit de Midden-Oosterse keuken",
}

export const cuisinePhrase = (locale: Locale, name: string): string => {
  const key = name.toLowerCase()
  if (locale === "en") return `${name} cuisine`
  if (locale === "es") {
    return (
      SPANISH_PHRASES[key] ?? `de cocina ${termFor("es", "cuisine", name).toLocaleLowerCase("es")}`
    )
  }
  const phrase = DUTCH_PHRASES[key]
  if (phrase === undefined) throw new Error(`No nl cuisine phrase for "${name}"`)
  return phrase
}
