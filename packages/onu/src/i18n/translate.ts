import { chooseMessage, makeReplacements, translator as sharedTranslator, type Translator } from "@javaabu/i18n"

import { englishLine } from "./english"
import type { Translate, TranslateParams } from "./types"

const numberFormats = new Map<string, Intl.NumberFormat>()

/** A cached `Intl.NumberFormat` for a number locale. */
function numberFormat(numberLocale: string, options: Intl.NumberFormatOptions = {}) {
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
 * import { translator } from "@javaabu/i18n"
 * formatDistance(1200, onuTranslate(translator)) // "1.2 km"
 * ```
 */
export function onuTranslate(translator: Translator = sharedTranslator, locale?: string): Translate {
  const code = locale ?? translator.getLocale()
  return createTranslate(translator, code, translator.getConventions(code).numberLocale)
}
