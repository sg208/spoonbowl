import { describe, expect, it } from "vitest"
import { localePaths } from "@/lib/localePaths"

describe("localePaths", () => {
  it("builds each entry once per language, English with no lang param", async () => {
    const paths = await localePaths((locale) => [{ params: { id: "1" }, props: { tag: locale } }])
    expect(paths).toEqual([
      { params: { id: "1", lang: undefined }, props: { tag: "en", locale: "en" } },
      { params: { id: "1", lang: "es" }, props: { tag: "es", locale: "es" } },
      { params: { id: "1", lang: "nl" }, props: { tag: "nl", locale: "nl" } },
    ])
  })
})
