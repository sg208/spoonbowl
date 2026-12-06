import { DEFAULT_LOCALE, type Locale } from "@/i18n/config"
import { t } from "@/i18n/ui"

export interface PagerView {
  counter: string
  isFirst: boolean
  isLast: boolean
  nextLabel: string
}

// Position 0 is mise en place; 1..stepCount are the recipe steps.
export const describePosition = (
  position: number,
  stepCount: number,
  locale: Locale = DEFAULT_LOCALE
): PagerView => {
  const isFirst = position <= 0
  const isLast = position >= stepCount
  return {
    counter: isFirst
      ? t(locale, "cook.mise")
      : t(locale, "cook.counter", { position, total: stepCount }),
    isFirst,
    isLast,
    nextLabel: isLast ? t(locale, "cook.done") : t(locale, "cook.next"),
  }
}
