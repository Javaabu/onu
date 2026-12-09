"use client"

import * as React from "react"
import { normalizeLocale } from "@javaabu/i18n"
import { Direction, Slot } from "radix-ui"

import { DirectionOverrideContext } from "../i18n/direction-context"
import { LocaleScopeContext, type LocaleScope } from "../i18n/locale-scope"
import { useI18n } from "../i18n/use-i18n"

export interface LocaleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "dir" | "lang"> {
  /** The locale for this subtree, as `@javaabu/i18n` knows it: `"dv"`, `"en"`, `"en_GB"`. */
  value: string
  /** Override the direction. Defaults to the locale's (`rtl` for Dhivehi). */
  dir?: "ltr" | "rtl"
  /** Render the child element (a `<section>`, `<fieldset>`, `Card`, …) instead of a `<div>`. */
  asChild?: boolean
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Scopes a locale to a subtree, like `<Density>` scopes a density: a Dhivehi section in an English
 * form. Renders a `<div>` with `lang` and `dir`, so text and logical utilities flip inside it, and
 * makes every Onu component in it (including dialogs, popovers and selects opened from it) translate,
 * format and lay out in that locale. The app's locale stays as it is outside the subtree.
 *
 * The locale's `onu::` lines must be in the translator: `load(dv, { locale: "dv" })` with
 * `import dv from "@javaabu/onu/locales/dv"`, or an i18n loader (which `<Locale>` asks for them).
 */
export function Locale({ value, dir: dirProp, asChild = false, ...props }: LocaleProps) {
  const { translator } = useI18n()
  const locale = normalizeLocale(value)
  const dir = dirProp ?? translator.getDirection(locale)

  // Ask the translator's loader (if any) for the locale's lines; they re-render the subtree when they land.
  React.useEffect(() => {
    translator.loadLocale(locale).catch(() => {
      // A failed load leaves the fallback locale's lines in place, as it does for setLocale().
    })
  }, [translator, locale])

  const scope = React.useMemo<LocaleScope>(() => ({ locale, lang: locale.replace(/_/g, "-"), dir }), [locale, dir])
  const Comp = asChild ? Slot.Root : "div"

  return (
    <LocaleScopeContext.Provider value={scope}>
      <DirectionOverrideContext.Provider value={dir}>
        <Direction.DirectionProvider dir={dir}>
          <Comp data-slot="locale" lang={scope.lang} dir={dir} {...props} />
        </Direction.DirectionProvider>
      </DirectionOverrideContext.Provider>
    </LocaleScopeContext.Provider>
  )
}

/**
 * The locale Onu's components use here, as `@javaabu/i18n` spells it: the nearest `<Locale>`'s, or
 * the translator's current one. Pass it per call so your own text in a `<Locale>` matches Onu's:
 * `__("app.title", {}, locale)`, `formatDate(date, "PP", locale)`.
 */
export function useLocaleCode(): string {
  return useI18n().localeCode
}
