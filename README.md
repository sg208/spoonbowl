# Spoonbowl

Live at https://spoonbowl.engg.app. Source: https://github.com/sg208/spoonbowl.

Spoonbowl is a recipe site you can cook from, in English, Spanish and Dutch. It is a static Astro build that works as a PWA, so once it is installed the whole catalogue is available offline. Every recipe page has a cook mode with an ingredient checklist, a servings stepper, a one-step-at-a-time pager and a screen wake lock so the phone stays on while your hands are busy.

You can browse recipes from the home feed, or by category (tags), meal type, cuisine and difficulty. A search box built on an accessible combobox looks recipes up in an index generated at build time. The theme follows your system setting, and you can switch it to light or dark yourself.

## Languages

English lives at the root, Spanish under `/es/` and Dutch under `/nl/`. Every page has a language switch, sets `lang` and `hreflang`, and works the same in all three, including cook mode, search and offline use. Search finds recipes in the language of the page and ignores accents.

The Spanish and Dutch recipe text (names, ingredients and steps) is machine translation done with AI, and so are the interface strings. The site says so in the footer of every page and on every translated recipe, with a way to tell me when something reads wrong. Times, servings, calories and ratings are never translated or recalculated, they are the numbers from the source data. The legal pages and About are English only on purpose, and the language switch there sends you to the home page.

This language work is the result of merging an earlier project, reeeecipe (a Nuxt site with an English, Spanish and Dutch interface over the same DummyJSON recipes), into Spoonbowl. Both used the same 50 recipes, but reeeecipe only translated its interface, so Spoonbowl absorbed its languages rather than the other way round.

## Stack

- Astro 7, static output with `build.format: directory`; pages are file routes in `src/pages/`
- TypeScript, with plain TS for the client scripts in `src/scripts/` (there is no UI framework)
- Tailwind CSS 4 through its Vite plugin; design tokens are in `src/styles/global.css`
- Zod 4 checks the recipe data when the site is built
- Astro i18n routing (`prefixDefaultLocale: false`) with every page under `src/pages/[...lang]/`; strings and recipe translations live in `src/i18n/`
- `@vite-pwa/astro` and Workbox handle the service worker, configured in `astro.config.mjs`
- pnpm 10 (pinned in `packageManager`), Vitest 5, ESLint 10 and Prettier

You need Node 24 (CI builds on 24) and pnpm. If you have Corepack, `corepack enable` picks up the pinned pnpm version.

## Running it

```bash
pnpm install
pnpm dev
```

The dev server prints a local URL, usually `http://localhost:4321`. The service worker does not run in dev. To try offline behaviour, build the site and preview it:

```bash
pnpm build && pnpm preview
```

## Scripts

| Command             | What it does                                                |
| ------------------- | ----------------------------------------------------------- |
| `pnpm dev`          | Start the Astro dev server                                  |
| `pnpm build`        | Build the static site into `dist/` (fetches DummyJSON once) |
| `pnpm preview`      | Serve the built `dist/` locally                             |
| `pnpm typecheck`    | Run `astro check`                                           |
| `pnpm lint`         | Run ESLint, including the Astro accessibility rules         |
| `pnpm lint:fix`     | ESLint with `--fix`                                         |
| `pnpm format`       | Format everything with Prettier                             |
| `pnpm format:check` | Check formatting without writing                            |
| `pnpm fix`          | `lint:fix`, then `format`                                   |
| `pnpm test`         | Run the Vitest suite once                                   |
| `pnpm check:dist`   | Check the built `dist/` (run it after `pnpm build`)         |
| `pnpm check`        | Lint, typecheck, format check and tests in one go           |
| `pnpm run deploy`   | `check`, build, `check:dist`, then `wrangler deploy`        |

## Tests

The tests use Vitest and sit next to the code they cover as `src/**/*.test.ts`. They cover the API client and its Zod parsing, the catalogue, listing pages, slugs, time totals, SEO titles, search filtering, and the cook-mode pager, servings scaling and wake lock. The language work adds tests that every UI key exists in all three languages with the same placeholders, that every recipe has a Spanish and a Dutch translation with one line per source ingredient and step and the same numbers, that every cuisine, tag, meal type and difficulty has a translation, and that the locale routing helpers behave. One more test, `scripts/check-dist.test.mjs`, checks the dist checker itself.

`pnpm check:dist` runs after a build. It confirms that every page has exactly one unique `<title>`, that the manifest and service worker are linked, and that the service worker precaches the recipe pages (in all three languages) and caches images from `cdn.dummyjson.com`. For each language it also checks the page `lang`, the `hreflang` links and that their targets exist, the language switch, the AI translation notes, and that Spanish and Dutch have the same listing pages as English.

Before you push, run:

```bash
pnpm check && pnpm build && pnpm check:dist
```

## Data

The recipes come from DummyJSON (50 recipes, English only). DummyJSON's code is MIT licensed. I did not find a separate license for its recipe photos, so they are loaded from its CDN and not copied into this repo. The build makes one request to `https://dummyjson.com/recipes?limit=0` and turns the result into static pages in all three languages, adding the Spanish and Dutch text from `src/i18n/recipes.es.json` and `src/i18n/recipes.nl.json`, keyed by recipe id. If that request fails, the build fails; there is no snapshot to fall back on. Visitors' browsers never request recipe data, only the images from `cdn.dummyjson.com`. The fetch code is `fetchAllRecipes` in `src/lib/api.ts`, and `getCatalog()` in `src/lib/catalog.ts` builds the catalogue from it.

If DummyJSON adds or changes a recipe, the build fails with the recipe id until its translation is added, so a page is never half translated. Building the site needs no API keys or environment variables.

## Routes

Every route below exists in English at the root, and in Spanish and Dutch with an `/es` or `/nl` prefix, except the policy pages, About, `/gdpr` and `/404.html`, which are English only. Recipe slugs follow the translated name (`/es/recipe/1/pizza-margarita-clasica/`). Listing slugs stay in English in every language, so one URL shape serves all three.

- `/` is the recipe feed
- `/recipe/:id/:slug` is a recipe page with cook mode
- `/recipes/tags` and `/recipes/tag/:tag` list recipes by category
- `/recipes/meal-types` and `/recipes/meal-type/:mealType` list them by meal type
- `/recipes/cuisines` and `/recipes/cuisine/:cuisine` list them by cuisine
- `/recipes/difficulties` and `/recipes/difficulty/:difficulty` list them by difficulty
- `/about` explains how the site works
- `/privacy`, `/terms`, `/disclaimer` and `/accessibility` are the policy pages, linked from the footer; `/gdpr` redirects to `/privacy`

## Offline and caching

Every page and `search-index.json` are precached, so the full catalogue works offline after the first visit. Images from `cdn.dummyjson.com` are cached the first time they load (CacheFirst). An offline navigation the cache can't answer gets `/404.html`.

If the site seems stuck on an old version while you work on it, do a hard refresh or unregister the service worker in DevTools.

## Deploying

The live site is a Cloudflare Worker that serves `dist/` as static assets. The config is in `wrangler.jsonc`, and DNS for engg.app is on Cloudflare. To deploy:

```bash
pnpm run deploy
```

That runs `pnpm check`, builds the site, runs `pnpm check:dist` and then `wrangler deploy`, so nothing ships without passing lint and tests. It needs wrangler 4 and the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` environment variables.

One GitHub workflow runs on pushes to `main`. `release.yml` reads the `[Unreleased]` section of `CHANGELOG.md` and, when it has entries, bumps the version, tags a GitHub release and opens a PR that brings the bump back to `develop`.

## Project layout

- `src/pages/` holds the routes (`src/pages/[...lang]/` holds everything that exists in three languages)
- `src/i18n/` holds the locale config, UI strings (`ui.en.ts`, `ui.es.ts`, `ui.nl.ts`), taxonomy terms, listing copy and the recipe translations
- `src/layouts/BaseLayout.astro` is the shared layout, and it also links the manifest and the service worker
- `src/components/` holds the Astro components
- `src/lib/` holds the API client, catalogue, listing, SEO, search and cook-mode logic
- `src/scripts/` holds the browser scripts for the theme, cook mode, search and the home showcase
- `scripts/check-dist.mjs` is the post-build checker
- `public/` holds the icons and `robots.txt`

## Accessibility

`BaseLayout.astro` has a skip link to the main region (`#main`). Moving between pages loads a full new document, so screen readers announce each page's `<title>` without extra code. ESLint runs the strict `jsx-a11y` rules on every `.astro` file.

## More docs

- `design.md` covers the architecture and the main decisions
- `CHANGELOG.md` lists the releases

## License

The code is MIT licensed (see `LICENSE`). Recipe text and photos come from DummyJSON and belong to their owners. The Spanish and Dutch translations are mine, made with AI.
