"use client"

import * as React from "react"
import type { Translator } from "@javaabu/i18n"
import { useTranslation as useI18nTranslation } from "@javaabu/i18n/react"

import { DirectionOverrideContext } from "./direction-context"
import { attachTranslator } from "./english"
import { LocaleScopeContext } from "./locale-scope"
import { createTranslate } from "./translate"
import type { ActiveLocale, Translate } from "./types"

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
