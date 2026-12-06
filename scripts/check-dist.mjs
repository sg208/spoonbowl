import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import {
  DEFAULT_LOCALE,
  FOOTER_AI_NOTES,
  LOCALES,
  prefixFor,
  RECIPE_AI_NOTES,
  REPO_LABELS,
} from "./dist-locales.mjs"

const distArgIndex = process.argv.indexOf("--dist")
const dist = distArgIndex > -1 ? process.argv[distArgIndex + 1] : "dist"
const failures = []
const notes = []

const fail = (message) => failures.push(message)
const read = (path) => readFileSync(join(dist, path), "utf8")
const has = (path) => existsSync(join(dist, path))
const slugify = (value) => String(value).toLowerCase().replace(/\s+/g, "-")
const count = (text, pattern) => text.match(pattern)?.length ?? 0

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })

const readJson = (path) => {
  try {
    return JSON.parse(read(path))
  } catch {
    fail(`${path} missing or not valid JSON`)
    return null
  }
}

const readJsonQuiet = (path) => {
  try {
    return JSON.parse(read(path))
  } catch {
    return null
  }
}

const recipePath = (entry) => {
  const raw = entry.path ?? entry.url ?? `/recipe/${entry.id}/${entry.slug}/`
  return String(raw).replace(/^https?:\/\/[^/]+/, "")
}

const checkRecipes = (locale, index) => {
  const prefix = prefixFor(locale)
  index.forEach((entry) => {
    const path = recipePath(entry).replace(/^\/|\/$/g, "")
    if (!has(`${path}/index.html`)) fail(`missing recipe page ${path}/`)
  })
  const built = has(`${prefix}recipe`)
    ? walk(join(dist, `${prefix}recipe`)).filter((file) => file.endsWith("index.html")).length
    : 0
  if (built !== index.length) {
    fail(`${locale}: recipe pages ${built} != search-index entries ${index.length}`)
  }
}

const listFromIndex = (index, field) => {
  const values = index.flatMap((entry) => [entry[field]].flat()).filter(Boolean)
  return [...new Set(values.map(slugify))]
}

const LISTING_GROUPS = [
  ["cuisine", "cuisine"],
  ["meal-type", "mealType"],
  ["tag", "tags"],
  ["difficulty", "difficulty"],
]

const listingDirs = (prefix, dir) => {
  const dirPath = join(dist, prefix, "recipes", dir)
  return existsSync(dirPath) ? readdirSync(dirPath) : []
}

// English slugs come from the index; Spanish and Dutch share them (names change, URLs do not).
const checkListings = (index) => {
  LISTING_GROUPS.forEach(([dir, field]) => {
    const fromIndex = listFromIndex(index, field)
    if (fromIndex.length === 0) {
      notes.push(`index has no "${field}" field; checked recipes/${dir}/* dirs are non-empty only`)
      const dirs = listingDirs("", dir)
      if (dirs.length === 0) fail(`no listing pages under recipes/${dir}/`)
      dirs.forEach((name) => {
        if (!has(`recipes/${dir}/${name}/index.html`))
          fail(`missing recipes/${dir}/${name}/index.html`)
      })
      return
    }
    fromIndex.forEach((slug) => {
      if (!has(`recipes/${dir}/${slug}/index.html`)) fail(`missing listing recipes/${dir}/${slug}/`)
    })
  })
}

const checkTranslatedListings = (locale) => {
  const prefix = prefixFor(locale)
  LISTING_GROUPS.forEach(([dir]) => {
    const english = listingDirs("", dir)
    english.forEach((name) => {
      if (!has(`${prefix}recipes/${dir}/${name}/index.html`)) {
        fail(`${locale}: missing ${prefix}recipes/${dir}/${name}/ that English has`)
      }
    })
    const extra = listingDirs(prefix, dir).filter((name) => !english.includes(name))
    if (extra.length > 0)
      fail(`${locale}: ${prefix}recipes/${dir}/ has pages English lacks: ${extra}`)
  })
}

const checkStatic = () => {
  ;["about", "privacy", "terms", "disclaimer", "accessibility"].forEach((name) => {
    if (!has(`${name}/index.html`)) fail(`missing page ${name}/index.html`)
  })
  if (!has("404.html") && !has("404/index.html")) fail("missing 404 page")
  LOCALES.forEach((locale) => {
    const prefix = prefixFor(locale)
    if (!has(`${prefix}index.html`)) fail(`missing ${prefix}index.html`)
    ;["cuisines", "meal-types", "tags", "difficulties"].forEach((name) => {
      if (!has(`${prefix}recipes/${name}/index.html`))
        fail(`missing ${prefix}recipes/${name}/index.html`)
    })
  })
  if (!has("gdpr/index.html")) return fail("missing gdpr/index.html")
  if (!/http-equiv=["']refresh["'][^>]*\/privacy/i.test(read("gdpr/index.html"))) {
    fail("gdpr page does not redirect to /privacy")
  }
}

const checkManifest = () => {
  const manifest = readJson("manifest.webmanifest")
  if (!manifest) return
  if (manifest.name !== "Spoonbowl - Recipe Discovery") fail("manifest name mismatch")
  if (manifest.theme_color !== "#16110e") fail("manifest theme_color mismatch")
  if (manifest.background_color !== "#16110e") fail("manifest background_color mismatch")
  const icons = manifest.icons ?? []
  if (icons.length !== 3) fail(`manifest has ${icons.length} icons, expected 3`)
  icons.forEach((icon) => {
    if (!has(String(icon.src).replace(/^\//, "")))
      fail(`manifest icon missing on disk: ${icon.src}`)
  })
}

const checkServiceWorker = () => {
  if (!has("sw.js")) return fail("missing sw.js")
  const sw = read("sw.js")
  ;["skipWaiting", "clientsClaim", "cdn", "search-index.json"].forEach((needle) => {
    if (!sw.includes(needle)) fail(`sw.js missing ${needle}`)
  })
  if (!/cdn\\?\.dummyjson\\?\.com/.test(sw)) fail("sw.js missing cdn.dummyjson.com runtime rule")
  // Pages build to `x/index.html`; without the redirect, slashless `/x` navigations get the 404 page.
  if (!/denylist:/.test(sw) || !/Response\.redirect\(/.test(sw)) {
    fail("sw.js missing the slashless /x → /x/ navigation redirect")
  }
  LOCALES.forEach((locale) => {
    const prefix = prefixFor(locale)
    const precached = count(sw, new RegExp(`url:\\s*["']${prefix}recipe/`, "g"))
    if (precached < 50)
      fail(`sw.js precache has ${precached} ${prefix}recipe/ urls, expected >= 50`)
    if (!sw.includes(`${prefix}search-index.json`))
      fail(`sw.js does not precache ${prefix}search-index.json`)
  })
}

const checkSitemap = () => {
  if (!has("sitemap-index.xml")) fail("missing sitemap-index.xml")
  const sitemapLines = has("robots.txt")
    ? read("robots.txt")
        .split("\n")
        .filter((line) => /^sitemap:/i.test(line))
    : []
  if (sitemapLines.length !== 1 || !sitemapLines[0].includes("sitemap-index.xml")) {
    fail("robots.txt must have exactly one Sitemap line naming sitemap-index.xml")
  }
}

const checkAssets = (files) => {
  files
    .filter((file) => /\.(html|js)$/.test(file))
    .forEach((file) => {
      if (readFileSync(file, "utf8").includes("dummyjson.com/recipes")) {
        fail(`${file} references dummyjson.com/recipes`)
      }
    })
}

const checkTitles = (htmlFiles) => {
  const seen = new Map()
  htmlFiles.forEach((file) => {
    const html = readFileSync(file, "utf8")
    if (/http-equiv=["']refresh["']/i.test(html)) return // redirect stubs carry no real title
    const titles = [...html.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/g)].map((match) => match[1])
    if (titles.length !== 1) return fail(`${file}: expected 1 <title>, found ${titles.length}`)
    if (!titles[0].includes(" | Spoonbowl")) fail(`${file}: title lacks " | Spoonbowl"`)
    if (seen.has(titles[0]))
      fail(`duplicate title "${titles[0]}": ${seen.get(titles[0])} and ${file}`)
    seen.set(titles[0], file)
  })
}

const FOOTER_LINKS = ["/accessibility/", "/privacy/", "/terms/", "/disclaimer/"]
const REPO_URL = "https://github.com/sg208/spoonbowl"
const GITHUB_LINK = /<a\s[^>]*href=["']https:\/\/github\.com[^"']*["'][^>]*>/gi

// Site chrome carries exactly one GitHub link: the footer icon to the repo.
const checkRepoLink = (label, html, footer, locale) => {
  const repoLabel = REPO_LABELS[locale]
  const chrome = html.replace(/<main[\s>][\s\S]*<\/main>/, "")
  const chromeLinks = chrome.match(GITHUB_LINK) ?? []
  if (chromeLinks.length !== 1)
    return fail(
      `${label}: expected exactly 1 GitHub link outside <main>, found ${chromeLinks.length}`
    )
  const footerLink = footer.match(GITHUB_LINK)?.[0]
  if (!footerLink?.includes(`href="${REPO_URL}"`))
    return fail(`${label}: footer missing link to ${REPO_URL}`)
  if (!footerLink.includes(`aria-label="${repoLabel}"`))
    fail(`${label}: footer GitHub link needs aria-label="${repoLabel}"`)
}

const hrefsOf = (html, pattern) => [...html.matchAll(pattern)].map((match) => match[1])

// A page in one language must say so (html lang) and point at the same page in the others.
const checkLanguage = (label, html, locale, { isTranslatable }) => {
  const lang = html.match(/<html[^>]*\slang="([^"]*)"/)?.[1]
  if (lang !== locale) fail(`${label}: <html lang> is "${lang}", expected "${locale}"`)
  const alternates = hrefsOf(html, /<link\s[^>]*rel="alternate"[^>]*hreflang="([^"]*)"/g)
  if (!isTranslatable) {
    if (alternates.length > 0) fail(`${label}: English-only page must not declare hreflang`)
    return
  }
  ;[...LOCALES, "x-default"].forEach((code) => {
    if (!alternates.includes(code)) fail(`${label}: missing hreflang="${code}"`)
  })
  hrefsOf(html, /<link\s[^>]*rel="alternate"[^>]*href="([^"]*)"/g).forEach((href) => {
    const path = href.replace(/^https?:\/\/[^/]+/, "").replace(/^\//, "")
    if (!has(`${path}index.html`)) fail(`${label}: hreflang target ${href} is not in dist`)
  })
  const switcher = html.match(/<nav[^>]*class="lang-switch"[\s\S]*?<\/nav>/)?.[0] ?? ""
  LOCALES.forEach((code) => {
    if (!new RegExp(`<a\\s[^>]*lang="${code}"[^>]*hreflang="${code}"`).test(switcher))
      fail(`${label}: language switch missing the ${code} link`)
  })
}

const checkAiNotes = (label, footer, main, locale, { isRecipe }) => {
  if (!footer.includes(FOOTER_AI_NOTES[locale]))
    fail(`${label}: footer missing the AI translation note "${FOOTER_AI_NOTES[locale]}"`)
  if (isRecipe && locale !== DEFAULT_LOCALE && !main.includes(RECIPE_AI_NOTES[locale]))
    fail(`${label}: recipe page missing the AI translation note "${RECIPE_AI_NOTES[locale]}"`)
}

const checkLandmarks = (label, path, locale = DEFAULT_LOCALE, options = {}) => {
  const { isTranslatable = true, isRecipe = false } = options
  if (!has(path)) return
  const html = read(path)
  const body = html.slice(Math.max(html.indexOf("<body"), 0))
  const first = body.match(
    /<(?:a\s[^>]*href|button|input|select|textarea|[a-z]+\s[^>]*tabindex)[^>]*>/i
  )
  if (!first || !/^<a\s[^>]*href=["']#main["']/i.test(first[0])) {
    fail(`${label}: first focusable is not the skip link href="#main"`)
  }
  const h1 = count(html, /<h1[\s>]/g)
  const main = count(html, /<main[\s>]/g)
  if (h1 !== 1) fail(`${label}: expected 1 h1, found ${h1}`)
  if (main !== 1) fail(`${label}: expected 1 main, found ${main}`)
  // @vite-pwa/astro does not inject into Astro HTML; BaseLayout.astro must link both.
  ;['rel="manifest"', "/registerSW.js"].forEach((needle) => {
    if (!html.includes(needle))
      fail(`${label}: missing PWA hook ${needle} — add it to src/layouts/BaseLayout.astro <head>`)
  })
  const footer = html.match(/<footer[\s>][\s\S]*<\/footer>/)?.[0] ?? ""
  FOOTER_LINKS.forEach((href) => {
    if (!footer.includes(`href="${href}"`)) fail(`${label}: footer missing link to ${href}`)
  })
  checkRepoLink(label, html, footer, locale)
  checkLanguage(label, html, locale, { isTranslatable })
  const mainHtml = html.match(/<main[\s>][\s\S]*<\/main>/)?.[0] ?? ""
  checkAiNotes(label, footer, mainHtml, locale, { isRecipe })
}

const checkLocale = (locale) => {
  const prefix = prefixFor(locale)
  const index = readJson(`${prefix}search-index.json`)
  if (!Array.isArray(index))
    return index ? fail(`${prefix}search-index.json is not an array`) : undefined
  if (locale === DEFAULT_LOCALE) {
    checkListings(index)
  } else {
    checkTranslatedListings(locale)
  }
  checkRecipes(locale, index)
  const first = recipePath(index[0] ?? {}).replace(/^\/|\/$/g, "")
  checkLandmarks(`${locale} recipe page`, `${first}/index.html`, locale, { isRecipe: true })
  checkLandmarks(`${locale} home`, `${prefix}index.html`, locale)
  checkLandmarks(`${locale} listing page`, `${prefix}recipes/cuisines/index.html`, locale)
}

const run = () => {
  if (!existsSync(dist)) return fail(`dist directory not found: ${dist}`)
  const files = walk(dist)
  LOCALES.forEach(checkLocale)
  const counts = LOCALES.map(
    (locale) => readJsonQuiet(`${prefixFor(locale)}search-index.json`)?.length
  )
  if (new Set(counts).size > 1) fail(`languages disagree on recipe count: ${counts.join(" / ")}`)
  checkStatic()
  checkManifest()
  checkServiceWorker()
  checkSitemap()
  checkAssets(files)
  checkTitles(files.filter((file) => file.endsWith(".html")))
  ;["accessibility", "privacy", "terms", "disclaimer"].forEach((name) =>
    checkLandmarks(`${name} page`, `${name}/index.html`, DEFAULT_LOCALE, { isTranslatable: false })
  )
}

run()
if (notes.length > 0) process.stdout.write(`${[...new Set(notes)].join("\n")}\n`)
if (failures.length > 0) {
  process.stderr.write(`check-dist: ${failures.length} failure(s)\n- ${failures.join("\n- ")}\n`)
  process.exit(1)
}
process.stdout.write("check-dist: ok\n")
