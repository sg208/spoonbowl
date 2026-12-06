import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config"
import type { CatalogGroup } from "@/lib/catalog"

export interface SiblingItem {
  name: string
  href: string
  count: number
}

export interface IndexItem extends SiblingItem {
  image: string | undefined
}

export interface ListingProps {
  group: CatalogGroup
  siblings: SiblingItem[]
  locale: Locale
}

const groupHref = (basePath: string, group: CatalogGroup, locale: Locale): string =>
  localizePath(`${basePath}${group.slug}/`, locale)

export const listingPaths = <ParamName extends string>(
  groups: CatalogGroup[],
  paramName: ParamName,
  basePath: string,
  locale: Locale = DEFAULT_LOCALE
): { params: Record<ParamName, string>; props: ListingProps }[] =>
  groups.map((group) => ({
    params: { [paramName]: group.slug } as Record<ParamName, string>,
    props: {
      group,
      locale,
      siblings: groups
        .filter((other) => other.slug !== group.slug)
        .map((other) => ({
          name: other.name,
          href: groupHref(basePath, other, locale),
          count: other.recipes.length,
        })),
    },
  }))

export const toIndexItems = (
  groups: CatalogGroup[],
  basePath: string,
  locale: Locale = DEFAULT_LOCALE
): IndexItem[] =>
  groups.map((group) => ({
    name: group.name,
    href: groupHref(basePath, group, locale),
    count: group.recipes.length,
    image: group.recipes[0]?.image,
  }))
