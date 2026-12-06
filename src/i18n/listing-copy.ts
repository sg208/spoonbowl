import type { Locale } from "@/i18n/config"

// Written descriptions for the groups that have one. Anything else falls back to a template in
// the UI strings (listing.copy.*), so a new cuisine or tag still gets a plain sentence.
interface CopySet {
  cuisine: Record<string, string>
  difficulty: Record<string, string>
  mealType: Record<string, string>
}

export const LISTING_COPY: Record<Locale, CopySet> = {
  en: {
    cuisine: {
      Italian: "Pasta, pizza and the slow sauces that go with them.",
      Asian: "Stir-fries, noodles and rice dishes from East and Southeast Asian kitchens.",
      Mexican: "Tacos, salsas and stews built on chiles, lime and fresh herbs.",
      Mediterranean: "Olive oil, herbs, grains and plenty of vegetables.",
      Japanese: "Ramen, teriyaki and other dishes where balance matters.",
      Indian: "Spiced curries, dals and dosas from across India's regions.",
      Thai: "Curries and noodles that balance sweet, sour, salty and hot.",
    },
    difficulty: {
      Easy: "Short prep, few techniques, hard to get wrong.",
      Medium: "More steps and a bit more time, for cooks who want to stretch.",
      Hard: "Longer prep and harder techniques. Worth it on a free afternoon.",
    },
    mealType: {
      Breakfast: "Quick weekday breakfasts and slower ones for the weekend.",
      Lunch: "Sandwiches, salads and other midday meals.",
      Dinner: "Weeknight staples and bigger dishes for when you have time.",
      Brunch: "Late-morning dishes for a slow weekend.",
      Snack: "Small bites for between meals.",
      Dessert: "Cakes, puddings and other things with sugar in them.",
      Appetizer: "Starters and small plates to open a meal.",
      "Side dish": "Sides to put next to a main course.",
      "Main course": "Dishes that make the centre of a meal.",
      "Street food": "Food from markets and stalls around the world.",
    },
  },
  es: {
    cuisine: {
      Italian: "Pasta, pizza y las salsas de cocción lenta que las acompañan.",
      Asian: "Salteados, fideos y platos de arroz de las cocinas de Asia oriental y sudoriental.",
      Mexican: "Tacos, salsas y guisos con chiles, lima y hierbas frescas.",
      Mediterranean: "Aceite de oliva, hierbas, cereales y muchas verduras.",
      Japanese: "Ramen, teriyaki y otros platos donde importa el equilibrio.",
      Indian: "Currys especiados, dals y dosas de las distintas regiones de la India.",
      Thai: "Currys y fideos que equilibran lo dulce, lo ácido, lo salado y lo picante.",
    },
    difficulty: {
      Easy: "Poca preparación, pocas técnicas y difícil equivocarse.",
      Medium: "Más pasos y algo más de tiempo, para quien quiere subir un nivel.",
      Hard: "Más preparación y técnicas más difíciles. Merece la pena en una tarde libre.",
    },
    mealType: {
      Breakfast: "Desayunos rápidos para entre semana y otros más pausados para el fin de semana.",
      Lunch: "Bocadillos, ensaladas y otras comidas de mediodía.",
      Dinner: "Platos de siempre para entre semana y otros más grandes para cuando hay tiempo.",
      Brunch: "Platos de media mañana para un fin de semana tranquilo.",
      Snack: "Bocados pequeños para entre horas.",
      Dessert: "Tartas, flanes y otras cosas con azúcar.",
      Appetizer: "Entrantes y platos pequeños para abrir la comida.",
      "Side dish": "Guarniciones para acompañar un plato principal.",
      "Main course": "Platos que son el centro de la comida.",
      "Street food": "Comida de mercados y puestos de todo el mundo.",
    },
  },
  nl: {
    cuisine: {
      Italian: "Pasta, pizza en de langzaam gekookte sauzen die erbij horen.",
      Asian:
        "Roerbakgerechten, noedels en rijstgerechten uit Oost- en Zuidoost-Aziatische keukens.",
      Mexican: "Taco's, salsa's en stoofschotels met chilipepers, limoen en verse kruiden.",
      Mediterranean: "Olijfolie, kruiden, granen en veel groenten.",
      Japanese: "Ramen, teriyaki en andere gerechten waar balans telt.",
      Indian: "Pittige curry's, dals en dosa's uit alle regio's van India.",
      Thai: "Curry's en noedels die zoet, zuur, zout en pittig in balans brengen.",
    },
    difficulty: {
      Easy: "Weinig voorbereiding, weinig technieken en moeilijk om mis te gaan.",
      Medium: "Meer stappen en iets meer tijd, voor wie zichzelf wil uitdagen.",
      Hard: "Meer voorbereiding en lastigere technieken. De moeite waard op een vrije middag.",
    },
    mealType: {
      Breakfast: "Snelle ontbijtjes door de week en rustigere voor het weekend.",
      Lunch: "Broodjes, salades en andere maaltijden voor tussen de middag.",
      Dinner: "Vaste waarden voor door de week en grotere gerechten voor als je tijd hebt.",
      Brunch: "Gerechten voor het late ochtenduur in een rustig weekend.",
      Snack: "Kleine hapjes voor tussen de maaltijden.",
      Dessert: "Taarten, puddingen en andere dingen met suiker.",
      Appetizer: "Voorgerechten en kleine bordjes om een maaltijd te openen.",
      "Side dish": "Bijgerechten naast een hoofdgerecht.",
      "Main course": "Gerechten die het middelpunt van de maaltijd vormen.",
      "Street food": "Eten van markten en kraampjes over de hele wereld.",
    },
  },
}
