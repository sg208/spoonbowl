# design.md — Spoonbowl

## Architecture

- **Shape**: Astro 7 static site (`output: static`, `build.format: directory`) — `astro.config.mjs`
- **Pages**: `src/pages/**` → one HTML file per route; dynamic routes via `getStaticPaths` from the catalogue
- **Client JS**: vanilla TS only — `src/scripts/{theme,cook-mode,cook-checklist,search,showcase,nav-menu}.ts`; no UI framework
- **Styles**: Tailwind v4 + tokens `src/styles/global.css`; motion `src/styles/motion.css`; cook mode `src/styles/cook.css`
- **PWA**: `@vite-pwa/astro` in `astro.config.mjs`; hooks hand-linked in `src/layouts/BaseLayout.astro`

## Data flow

1. Build → `getCatalog()` (`src/lib/catalog.ts`, memoised) → `fetchAllRecipes()` (`src/lib/api.ts`, one `limit=0` fetch, Zod parse)
2. Catalogue → derived cuisines / tags / meal types / difficulties + slugs (`src/lib/utils/slug.ts`)
3. Pages render static HTML per language (`localePaths`); `src/pages/search-index.json.ts` emits the slim search index
4. Runtime: browser loads HTML + `/search-index.json`; images from `cdn.dummyjson.com`
5. Service worker precaches every HTML page + search index; images CacheFirst at runtime

## Key decisions

- **Build-time data**: one fetch per build, aborted after 30 s (`FETCH_TIMEOUT_MS`); a failed or timed-out fetch fails the build with its HTTP status. WHY: fast delivery, no runtime API dependency; deploy never uploads a broken build. `src/lib/api.ts`
- **No ClientRouter / RouteAnnouncer / view transitions**: MPA reloads announce the new `<title>` natively. `@view-transition` was removed (jittered against reveal entrances). `src/styles/motion.test.ts`
- **Plain `<img>` to cdn.dummyjson.com**: `astro:assets` remote optimisation would add ~50 files per deploy for little offline gain
- **Hosting = Cloudflare Worker static assets** at https://spoonbowl.engg.app: `wrangler.jsonc` (assets dir `dist`, custom-domain route, `workers_dev: false`) · `pnpm run deploy` = `pnpm check && pnpm build && pnpm check:dist && wrangler deploy` (`package.json:21`). WHY: one host for a static `dist/`; Vercel, Netlify, Railway, Cloudflare Pages, Bunny, `engg.me` retired <!-- enggflo -->
- **Policy pages + repo link**: `src/pages/{accessibility,privacy,terms}.astro` state facts that match the code; footer links them plus one small GitHub icon link to the repo (`src/components/Footer.astro`). WHY: public repo; `pnpm check:dist` asserts the footer links and exactly one GitHub link in site chrome (`scripts/check-dist.mjs`) <!-- enggflo -->
- **Three languages, one catalogue**: English at `/`, Spanish `/es/`, Dutch `/nl/` via Astro i18n (`prefixDefaultLocale: false`) and one `[...lang]` route tree. Recipe text comes from DummyJSON in English; Spanish and Dutch are AI translations stored by recipe id (`src/i18n/recipes.*.json`) and merged at build, so cook mode, search and the offline precache work the same in each. Listing slugs stay English (one URL shape), recipe slugs follow the translated name. Legal pages and About stay English only. WHY: reeeecipe translated only its UI over the same 50 recipes; translating the recipes themselves is what makes cook mode useful in another language. Translations are labelled on the site, never silently passed off as source data. `src/i18n/`
- **Vanilla TS over islands**: cook mode + search are ~100–150 lines each; a framework runtime is not worth it
- **Directory URLs + identity `manifestTransforms`**: keeps `/x/` URLs from the SPA and makes `/x/` hit the precache. `astro.config.mjs`
- **`@vite-pwa/astro` held at 1.2 on Astro 7**: 1.2 peers Astro ≤5 (overridden in `package.json` `pnpm.peerDependencyRules`); 2.0 emits a `sw.js` with unresolved `@vite-pwa/workbox-swkit` imports
- **Cook mode scaling**: DummyJSON ingredients have no quantities (0/417), so servings + kcal scale and the page says so. `src/lib/cook/scale.ts`

## Design system

- **Direction**: one-motif, refined to a quieter register: the bowl half-disc is still the only shape (photo masks, buttons, bullets, footer mark), but at smaller scale; the hero holds a real dish in the bowl instead of a flat accent field
- **Type**: Jost (self-hosted, `@fontsource/jost`), sentence case, weight 500 for headings; page titles one step larger than section titles
- **Palette**: warm charcoal ground (dark) / stone ground (light); one saffron accent (`#e9a03f` dark, `#8c4a0c` light) on actions, the progress bar and the motif. Every text pair ≥ 4.5:1. Roles in `src/styles/global.css`
- **Cook mode first**: home hero and recipe header link straight to cook mode; step mode shows a segmented progress bar, a large step, 72px Prev/Next (sticky on phones), Arrow keys + Esc; ingredient ticks persist per recipe (`src/scripts/cook-checklist.ts`, `src/lib/cook/checklist.ts`)
- **Gate**: visual check at 1440/768/390 for `/`, `/recipes/cuisine/italian/`, a recipe page
