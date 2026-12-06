import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { afterAll, describe, expect, it } from "vitest"
import {
  FOOTER_AI_NOTES,
  LOCALES,
  prefixFor,
  RECIPE_AI_NOTES,
  REPO_LABELS,
} from "./dist-locales.mjs"

const script = join(dirname(fileURLToPath(import.meta.url)), "check-dist.mjs")
const roots = []

const write = (root, path, content) => {
  const file = join(root, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, String(content))
}

const pwaHead =
  '<link rel="manifest" href="/manifest.webmanifest" /><script src="/registerSW.js"></script>'

const repoIcon = (locale = "en") =>
  `<a href="https://github.com/sg208/spoonbowl" aria-label="${REPO_LABELS[locale]}" target="_blank"><svg aria-hidden="true"></svg></a>`

const footer = (hrefs, repo, locale) =>
  `<footer>${hrefs.map((href) => `<a href="${href}">x</a>`).join("")}<p>${FOOTER_AI_NOTES[locale]}</p>${repo}</footer>`

const footerHrefs = ["/accessibility/", "/privacy/", "/terms/", "/disclaimer/"]

// A translated page names its language and points at its twins; the same-path twin is enough here.
const alternateLinks = (twinPath) =>
  [...LOCALES, "x-default"]
    .map((code) => {
      const locale = code === "x-default" ? "en" : code
      return `<link rel="alternate" hreflang="${code}" href="https://spoonbowl.engg.app/${prefixFor(locale)}${twinPath}" />`
    })
    .join("")

const switcher = `<nav class="lang-switch">${LOCALES.map((code) => `<a href="/" lang="${code}" hreflang="${code}">${code}</a>`).join("")}</nav>`

const page = (
  title,
  {
    skip = true,
    h1 = 1,
    main = 1,
    pwa = true,
    links = footerHrefs,
    repo,
    locale = "en",
    twin,
    recipeNote = false,
    lang = locale,
  } = {}
) =>
  `<!doctype html><html lang="${lang}"><head><title>${title}</title>${pwa ? pwaHead : ""}${twin === undefined ? "" : alternateLinks(twin)}</head><body>` +
  (skip ? '<a href="#main">Skip</a>' : '<a href="/x">x</a>') +
  (twin === undefined ? "" : switcher) +
  '<main id="main">'.repeat(main) +
  "<h1>H</h1>".repeat(h1) +
  (recipeNote ? `<p>${RECIPE_AI_NOTES[locale]}</p>` : "") +
  "</main>".repeat(main) +
  footer(links, repo ?? repoIcon(locale), locale) +
  "</body></html>"

const swRedirect = "{denylist:[]};Response.redirect(url,301);"

const sw = (recipeCount, { redirect = true } = {}) =>
  "self.skipWaiting();clientsClaim();/^https:\\/\\/cdn\\.dummyjson\\.com/;" +
  (redirect ? swRedirect : "") +
  "[" +
  LOCALES.flatMap((locale) =>
    Array.from(
      { length: recipeCount },
      (_, i) => `{url:"${prefixFor(locale)}recipe/${i + 1}/s/index.html"}`
    )
  ).join(",") +
  LOCALES.map((locale) => `,{url:"${prefixFor(locale)}search-index.json"}`).join("") +
  "]"

const ENGLISH_PAGES = ["about", "privacy", "terms", "disclaimer", "accessibility"]

const writeLocale = (root, locale) => {
  const prefix = prefixFor(locale)
  const options = (twin) => ({ locale, twin })
  const index = Array.from({ length: 50 }, (_, i) => ({
    id: i + 1,
    slug: "s",
    path: `/${prefix}recipe/${i + 1}/s/`,
    // Translated names, as the real index has: only English slugs are checked against them.
    cuisine: locale === "en" ? "Italian" : "Italiana",
    tags: ["Pasta"],
    mealType: ["Dinner"],
    difficulty: "Easy",
  }))
  write(root, `${prefix}search-index.json`, JSON.stringify(index))
  index.forEach((entry) =>
    write(root, `${prefix}recipe/${entry.id}/s/index.html`, {
      toString: () =>
        page(`Recipe ${entry.id} ${locale} | Spoonbowl`, {
          ...options(`recipe/${entry.id}/s/`),
          recipeNote: true,
        }),
    })
  )
  write(root, `${prefix}index.html`, page(`Home ${locale} | Spoonbowl`, options("")))
  ;["cuisines", "meal-types", "tags", "difficulties"].forEach((name) =>
    write(
      root,
      `${prefix}recipes/${name}/index.html`,
      page(`${name} ${locale} | Spoonbowl`, options(`recipes/${name}/`))
    )
  )
  ;[
    ["cuisine", "italian"],
    ["meal-type", "dinner"],
    ["tag", "pasta"],
    ["difficulty", "easy"],
  ].forEach(([dir, slug]) =>
    write(
      root,
      `${prefix}recipes/${dir}/${slug}/index.html`,
      page(`${dir} ${slug} ${locale} | Spoonbowl`, options(`recipes/${dir}/${slug}/`))
    )
  )
}

const makeDist = () => {
  const root = mkdtempSync(join(tmpdir(), "check-dist-"))
  roots.push(root)
  LOCALES.forEach((locale) => writeLocale(root, locale))
  ENGLISH_PAGES.forEach((name) => write(root, `${name}/index.html`, page(`${name} | Spoonbowl`)))
  write(root, "404.html", page("Not found | Spoonbowl"))
  write(root, "gdpr/index.html", '<meta http-equiv="refresh" content="0;url=/privacy/">')
  write(
    root,
    "manifest.webmanifest",
    JSON.stringify({
      name: "Spoonbowl - Recipe Discovery",
      theme_color: "#16110e",
      background_color: "#16110e",
      icons: [
        { src: "/icons/icon-192x192.png", sizes: "192x192" },
        { src: "/icons/icon-512x512.png", sizes: "512x512" },
        { src: "/icons/icon-512x512.png", sizes: "512x512", purpose: "any maskable" },
      ],
    })
  )
  write(root, "icons/icon-192x192.png", "x")
  write(root, "icons/icon-512x512.png", "x")
  write(root, "sw.js", sw(50))
  write(root, "sitemap-index.xml", "<sitemapindex/>")
  write(root, "robots.txt", "Sitemap: https://spoonbowl.engg.app/sitemap-index.xml\n")
  return root
}

const run = (dist) => spawnSync("node", [script, "--dist", dist], { encoding: "utf8" })

afterAll(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })))

describe("check-dist", () => {
  it("exits 0 on a complete dist", () => {
    const result = run(makeDist())
    expect(result.stderr).toBe("")
    expect(result.status).toBe(0)
  })

  it("exits 1 and lists each failure on a broken dist", () => {
    const root = makeDist()
    rmSync(join(root, "recipe/7"), { recursive: true })
    write(root, "about/index.html", page("Home | Spoonbowl"))
    write(root, "sw.js", sw(3, { redirect: false }))
    write(root, "index.html", page("Home | Spoonbowl", { skip: false, h1: 2 }))
    write(root, "robots.txt", "User-agent: *\n")
    write(root, "gdpr/index.html", "<p>no redirect</p>")
    write(root, "recipes/cuisines/index.html", page("cuisines | Spoonbowl", { pwa: false }))
    write(root, "terms/index.html", page("terms | Spoonbowl", { links: ["/privacy/"] }))
    write(
      root,
      "privacy/index.html",
      page("privacy | Spoonbowl", {
        repo: `<a href="https://github.com/sg208/spoonbowl">Source on GitHub</a>${repoIcon()}`,
      })
    )
    write(
      root,
      "disclaimer/index.html",
      page("disclaimer | Spoonbowl", {
        repo: '<a href="https://github.com/sg208/spoonbowl">Source on GitHub</a>',
      })
    )
    write(
      root,
      "accessibility/index.html",
      page("accessibility | Spoonbowl", {
        repo: repoIcon().replace("sg208/spoonbowl", "sg208/other"),
      })
    )
    const result = run(root)
    expect(result.status).toBe(1)
    ;[
      "recipe/7/s/",
      "duplicate title",
      "precache",
      "slashless",
      "skip link",
      "h1",
      "robots.txt",
      "gdpr",
      "listing page: missing PWA hook",
      "terms page: footer missing link to /disclaimer/",
      "privacy page: expected exactly 1 GitHub link outside <main>, found 2",
      "disclaimer page: footer GitHub link needs aria-label",
      "accessibility page: footer missing link to https://github.com/sg208/spoonbowl",
    ].forEach((fragment) => expect(result.stderr).toContain(fragment))
  })

  it("exits 1 and names each language problem", () => {
    const root = makeDist()
    rmSync(join(root, "nl/recipe/9"), { recursive: true })
    rmSync(join(root, "es/recipes/tag/pasta"), { recursive: true })
    write(root, "nl/recipes/tag/extra/index.html", page("extra | Spoonbowl", { locale: "nl" }))
    write(
      root,
      "es/index.html",
      page("Home es | Spoonbowl", { locale: "es", lang: "en", twin: "" })
    )
    write(root, "nl/index.html", page("Home nl | Spoonbowl", { locale: "nl" }))
    write(
      root,
      "es/recipes/cuisines/index.html",
      page("cuisines es | Spoonbowl", {
        locale: "es",
        twin: "recipes/cuisines/",
        repo: repoIcon("en"),
      })
    )
    write(
      root,
      "es/recipe/1/s/index.html",
      page("Recipe 1 es | Spoonbowl", { locale: "es", twin: "recipe/1/s/", recipeNote: false })
    )
    write(
      root,
      "recipes/cuisines/index.html",
      page("cuisines | Spoonbowl", { locale: "en", twin: "recipes/cuisines/nowhere/" })
    )
    write(root, "privacy/index.html", page("privacy | Spoonbowl", { twin: "privacy/" }))
    write(root, "sw.js", sw(50).replace(/\{url:"nl\/search-index\.json"\},?/, ""))
    const result = run(root)
    expect(result.status).toBe(1)
    ;[
      "nl: recipe pages 49 != search-index entries 50",
      "es: missing es/recipes/tag/pasta/ that English has",
      "nl: nl/recipes/tag/ has pages English lacks",
      '<html lang> is "en", expected "es"',
      "nl home: missing hreflang",
      "nl home: language switch missing the nl link",
      'es listing page: footer GitHub link needs aria-label="Código fuente en GitHub',
      "es recipe page: recipe page missing the AI translation note",
      "hreflang target https://spoonbowl.engg.app/recipes/cuisines/nowhere/ is not in dist",
      "privacy page: English-only page must not declare hreflang",
      "sw.js does not precache nl/search-index.json",
    ].forEach((fragment) => expect(result.stderr).toContain(fragment))
  })
})
