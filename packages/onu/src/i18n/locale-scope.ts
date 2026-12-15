"use client"

import * as React from "react"

/** A `<Locale>` subtree: the locale its Onu components translate and format in, and its `lang` and `dir`. */
export interface LocaleScope {
  /** The locale as `@javaabu/i18n` spells it (`dv`, `en_GB`): passed as the per-call locale. */
  locale: string
  /** BCP 47 code for the `lang` attribute (`dv`, `en-GB`). */
  lang: string
  dir: "ltr" | "rtl"
}

export const LocaleScopeContext = React.createContext<LocaleScope | undefined>(undefined)

/**
 * `lang` and `dir` for the content element of a portalled overlay (dialog, popover, select, menu,
 * tooltip, …) opened inside a `<Locale>`. Portals render at the end of `<body>`, outside the
 * `<Locale>` wrapper, so they would otherwise take the page's language and direction. Empty outside
 * a `<Locale>`, so overlays keep inheriting from `<html>`. Spread it before the caller's props.
 */
export function usePortalLocale(): { lang?: string; dir?: "ltr" | "rtl" } {
  const scope = React.useContext(LocaleScopeContext)
  return React.useMemo(() => (scope ? { lang: scope.lang, dir: scope.dir } : {}), [scope])
}
