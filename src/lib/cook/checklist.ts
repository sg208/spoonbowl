import { DEFAULT_LOCALE, type Locale } from "@/i18n/config"
import { t } from "@/i18n/ui"

// Stored ticks are untrusted (another tab, an old version): keep only non-negative integers.
export const parseChecked = (raw: string | null): number[] => {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    return value.filter((item): item is number => Number.isInteger(item) && item >= 0)
  } catch {
    return []
  }
}

export const describeChecked = (
  checkedCount: number,
  total: number,
  locale: Locale = DEFAULT_LOCALE
): string =>
  checkedCount >= total && total > 0
    ? t(locale, "cook.allGathered")
    : t(locale, "cook.gathered", { checked: checkedCount, total })
