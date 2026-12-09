"use client"

import * as React from "react"
import { chooseMessage, makeReplacements, translator as sharedTranslator, type Translator } from "@javaabu/i18n"
import { useTranslation as useI18nTranslation } from "@javaabu/i18n/react"

import { DirectionOverrideContext } from "./direction-context"
import { attachTranslator, englishLine } from "./english"
import { LocaleScopeContext } from "./locale-scope"
import type { ActiveLocale, Translate, TranslateParams } from "./types"

const numberFormats = new Map<string, Intl.NumberFormat>()

/** A cached `Intl.NumberFormat` for a number locale. */
export function numberFormat(numberLocale: string, options: Intl.NumberFormatOptions = {}) {
  const key = `${numberLocale}|${JSON.stringify(options)}`
  let formatter = numberFormats.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(numberLocale, options)
    numberFormats.set(key, formatter)
  }
  return formatter
}

/** Placeholder values as text: numbers in the locale's digits and grouping, missing ones left out. */
function replacements(params: TranslateParams | undefined, numberLocale: string) {
  const replace: Record<string, string> = {}
  if (!params) return replace
  for (const [name, value] of Object.entries(params)) {
    if (value === null || value === undefined) continue
    replace[name] = typeof value === "number" ? numberFormat(numberLocale).format(value) : value
  }
  return replace
}

/**
 * Onu's `t()` over a `@javaabu/i18n` translator: `t("form.required")` is `__("onu::form.required")`,
 * and a numeric `count` makes it `trans_choice("onu::…", count)`. When the translator has no line
 * (an `I18nProvider` translator Onu hasn't fed yet, e.g. a per-request one on the server), the
 * component's registered English line is used, then the key.
 */
export function createTranslate(translator: Translator, locale: string, numberLocale: string): Translate {
  return (key, params) => {
    const replace = replacements(params, numberLocale)
    const raw = params?.count
    const count = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN
    const plural = !Number.isNaN(count)
    const id = `onu::${key}`
    const line = plural ? translator.trans_choice(id, count, replace, locale) : translator.__(id, replace, locale)
    if (typeof line === "string" && !line.startsWith("onu::")) return line
    const fallback = englishLine(key)
    if (fallback === undefined) return key
    return makeReplacements(plural ? chooseMessage(fallback, count, "en") : fallback, replace)
  }
}

/**
 * Onu's `t` for the helpers that take one (`formatDistance`, `formatLatLng`, `hijriMonthName`, …):
 * reads `onu::` lines from a `@javaabu/i18n` translator (the shared one by default) in its
 * current locale, or the one given.
 *
 * ```ts
 * const { translator } = useTranslation() // @javaabu/i18n/react
 * formatDistance(1200, onuTranslate(translator)) // "1.2 km"
 * ```
 */
export function onuTranslate(translator: Translator = sharedTranslator, locale?: string): Translate {
  const code = locale ?? translator.getLocale()
  return createTranslate(translator, code, translator.getConventions(code).numberLocale)
}

function activeLocale(translator: Translator, locale: string): ActiveLocale {
  const { weekStartsOn, hourCycle, numberLocale } = translator.getConventions(locale)
  return {
    code: locale.replace(/_/g, "-"),
    dir: translator.getDirection(locale),
    weekStartsOn,
    hourCycle,
    numberLocale,
  }
}

export interface OnuI18n {
  /** `t("namespace.key", params)`: Onu's built-in `onu::` lines. */
  t: Translate
  /** The active locale: code, its own direction, and conventions. */
  locale: ActiveLocale
  /**
   * The active locale as the translator spells it (`dv`, `en_GB`): a `<Locale>`'s, or the
   * translator's current one. Pass it as the per-call locale to the translator's methods.
   */
  localeCode: string
  /** The direction to lay out in: `OnuProvider dir`, or the locale's. */
  dir: "ltr" | "rtl"
  /** The `@javaabu/i18n` translator in use: `I18nProvider`'s, or the shared one. */
  translator: Translator
}

/**
 * Onu's internal i18n hook. Reads the `@javaabu/i18n` translator (`I18nProvider`'s, or the shared
 * one) and re-renders when its locale or lines change. Inside a `<Locale>` it reads that locale
 * instead of the translator's current one (passed per call, so the app's locale stays as it is).
 * The direction is the locale's, unless `OnuProvider dir` or `<Locale dir>` overrides it. Apps use
 * `useTranslation()` from `@javaabu/i18n/react` instead.
 */
export function useI18n(): OnuI18n {
  const i18n = useI18nTranslation()
  const { translator } = i18n
  const dirOverride = React.useContext(DirectionOverrideContext)
  const scope = React.useContext(LocaleScopeContext)

  React.useEffect(() => attachTranslator(translator), [translator])

  // `useTranslation()` returns a new object whenever the locale or the lines change.
  return React.useMemo(() => {
    const code = scope?.locale ?? translator.getLocale()
    const locale = activeLocale(translator, code)
    const dir = dirOverride ?? locale.dir
    return { t: createTranslate(translator, code, locale.numberLocale), locale, localeCode: code, dir, translator }
  }, [i18n, dirOverride, scope]) // eslint-disable-line react-hooks/exhaustive-deps
}
