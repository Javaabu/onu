import * as React from "react"
import { render, type RenderOptions } from "@testing-library/react"
import axe from "axe-core"
import { expect } from "vitest"
import { createTranslator, type Translator } from "@javaabu/i18n"
import { getDateFnsLocale } from "@javaabu/i18n/date-fns"
import { I18nProvider } from "@javaabu/i18n/react"

import { attachTranslator } from "../src/i18n/english"
import type { ActiveDateLocale, Translate } from "../src/i18n/types"
import { createTranslate } from "../src/i18n/translate"
import { dv } from "../src/locales/dv"
import { OnuProvider, type OnuProviderProps } from "../src/providers/onu-provider"

/**
 * A fresh `@javaabu/i18n` translator for a test: English fallback, and Onu's Dhivehi lines
 * loaded for `dv`, so the first render is already in Dhivehi.
 */
export function testTranslator(locale = "en"): Translator {
  const translator = createTranslator({ locale, fallback: "en" })
  if (locale === "dv") translator.load(dv, { locale: "dv" })
  return translator
}

/** What components get from `useDateI18n()`, outside React: for testing helpers that take `t` and a locale. */
export function testI18n(code = "en"): { t: Translate; locale: ActiveDateLocale; translator: Translator } {
  const translator = testTranslator(code)
  attachTranslator(translator)
  const { weekStartsOn, hourCycle, numberLocale } = translator.getConventions()
  const locale: ActiveDateLocale = {
    code,
    dir: translator.getDirection(),
    weekStartsOn,
    hourCycle,
    numberLocale,
    dateFns: getDateFnsLocale(code, translator),
  }
  return { t: createTranslate(translator, code, numberLocale), locale, translator }
}

export interface RenderWithOnuOptions extends Omit<RenderOptions, "wrapper"> {
  /** Locale code for the test's translator. Default `"en"`. */
  locale?: string
  /** A translator to use instead of a fresh one for `locale`. */
  translator?: Translator
  dir?: "ltr" | "rtl"
  dark?: boolean
  provider?: Omit<OnuProviderProps, "children" | "dir">
}

/**
 * Renders inside `I18nProvider` (a fresh translator for `locale`) and `OnuProvider`, with a direction
 * and theme. Sets `lang` and `dir` on `<html>` as an app does with `@javaabu/i18n`'s `syncDocument()`
 * (`dir` wins, as in an app that forces a direction), so portalled overlays follow them. The theme
 * is left to the test (`dark` sets the class), unless `provider.theme` turns Onu's on.
 */
export function renderWithOnu(
  ui: React.ReactElement,
  { locale = "en", translator, dir, dark, provider, ...options }: RenderWithOnuOptions = {},
) {
  if (dark) document.documentElement.classList.add("dark")
  const i18n = translator ?? testTranslator(locale)
  document.documentElement.lang = i18n.getLocale().replace(/_/g, "-")
  document.documentElement.dir = dir ?? i18n.getDirection()
  return render(ui, {
    wrapper: ({ children }) => (
      <I18nProvider translator={i18n}>
        <OnuProvider dir={dir} theme={false} {...provider}>
          {children}
        </OnuProvider>
      </I18nProvider>
    ),
    ...options,
  })
}

/** A `renderHook` wrapper: `I18nProvider` with a fresh translator for `locale`, and `OnuProvider`. */
export function onuWrapper(locale = "en", provider: Omit<OnuProviderProps, "children"> = {}) {
  const translator = testTranslator(locale)
  return function OnuWrapper({ children }: { children?: React.ReactNode }) {
    return (
      <I18nProvider translator={translator}>
        <OnuProvider theme={false} {...provider}>
          {children}
        </OnuProvider>
      </I18nProvider>
    )
  }
}

/**
 * Runs axe-core and fails with a readable list of violations (R14.11).
 * Colour contrast is skipped because jsdom does not compute styles.
 */
export async function expectNoA11yViolations(container: Element = document.body, rules: axe.RuleObject = {}) {
  const results = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false }, ...rules },
  })
  const message = results.violations
    .map((v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.target.join(" ")).join("\n  ")}`)
    .join("\n")
  expect(results.violations, message).toHaveLength(0)
}

/** Runs a test body in LTR and RTL (R11.8). */
export const directions = ["ltr", "rtl"] as const
