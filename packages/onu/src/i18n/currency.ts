import type { Translator } from "@javaabu/i18n"

/** What `formatCurrency` wraps the amount in: Unicode isolates around `1`. */
const SAMPLE = "⁨1⁩"

/**
 * The locale's MVR wording from `@javaabu/i18n`'s `formatCurrency` (`MVR :amount`, `ރ. :amount`),
 * split around the amount, for callers that format the number themselves (chart axes, Excel).
 */
export function currencyWording(translator: Translator, locale?: string | null): { before: string; after: string } {
  const sample = translator.formatCurrency(1, { decimals: 0 }, locale)
  const at = sample.indexOf(SAMPLE)
  if (at < 0) return { before: "MVR ", after: "" }
  return { before: sample.slice(0, at), after: sample.slice(at + SAMPLE.length) }
}
