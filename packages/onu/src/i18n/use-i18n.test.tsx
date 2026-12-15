import * as React from "react"
import { act, render, renderHook, screen } from "@testing-library/react"
import { chooseMessage, createTranslator } from "@javaabu/i18n"
import { I18nProvider } from "@javaabu/i18n/react"
import { describe, expect, it } from "vitest"

import { messages as dv } from "../locales/dv/messages"
import { messages as en } from "../locales/en/messages"
import { onuLines } from "../locales/lines"
import { attachTranslator, registerEnglish } from "./english"
import { NAMESPACES } from "./types"
import { createTranslate } from "./translate"
import { useI18n } from "./use-i18n"
import { useDateI18n } from "./use-date-i18n"

registerEnglish({ common: en.common, listing: en.listing, form: en.form, date: en.date })

function translatorFor(locale: string) {
  const translator = createTranslator({ locale, fallback: "en" })
  attachTranslator(translator)
  if (locale === "dv") translator.load(onuLines(dv), { locale: "dv" })
  return translator
}

describe("createTranslate", () => {
  const t = createTranslate(translatorFor("en"), "en", "en")

  it("reads onu:: lines and fills in :params, numbers in the locale's format", () => {
    expect(t("common.required")).toBe("Required")
    expect(t("common.noResultsFor", { query: "Malé" })).toBe("No results for “Malé”")
    expect(t("listing.resultsInGroup", { count: 1200 })).toBe("1,200 results")
  })

  it("picks plural forms from a numeric count, including {0} lines", () => {
    expect(t("listing.resultsInGroup", { count: 1 })).toBe("1 result")
    expect(t("listing.resultsFor", { count: 0, query: "x" })).toBe("No results for “x”")
    expect(t("listing.resultsFor", { count: 1, query: "x" })).toBe("1 result for “x”")
    expect(t("listing.resultsFor", { count: 5, query: "x" })).toBe("5 results for “x”")
    expect(t("listing.resultsInGroup", { count: "2" })).toBe("2 results")
  })

  it("leaves missing params as placeholders and returns the key for unknown lines", () => {
    expect(t("common.noResultsFor")).toBe("No results for “:query”")
    expect(t("common.noResultsFor", { query: null })).toBe("No results for “:query”")
    expect(t("common.nothing")).toBe("common.nothing")
  })

  it("uses Dhivehi lines with Western digits, and English for lines Dhivehi lacks", () => {
    const translator = translatorFor("dv")
    const tdv = createTranslate(translator, "dv", translator.getConventions("dv").numberLocale)
    expect(tdv("common.required")).toBe(dv.common.required)
    expect(tdv("form.errorSummaryTitle", { count: 1 })).toBe("މި ފޯމުގައި 1 މައްސަލައެއް ވޭ")
    expect(tdv("form.errorSummaryTitle", { count: 0 })).toBe("މި ފޯމުގައި 0 މައްސަލަ ވޭ")
    expect(tdv("form.errorSummaryTitle", { count: 1234 })).toBe("މި ފޯމުގައި 1,234 މައްސަލަ ވޭ")
    const partial = createTranslator({ locale: "dv", fallback: "en" })
    partial.load({ "onu::common": { yes: "އާން" } }, { locale: "dv" })
    const tpartial = createTranslate(partial, "dv", "en")
    expect(tpartial("common.yes")).toBe("އާން")
    // Not fed yet: the registered English line is the last resort.
    expect(tpartial("common.no")).toBe("No")
  })
})

describe("useI18n", () => {
  it("reads the I18nProvider's translator and re-renders when its locale changes", () => {
    const translator = translatorFor("en")
    translator.load(onuLines(dv), { locale: "dv" })
    function Probe() {
      const { t, locale, dir } = useI18n()
      return (
        <span data-testid="probe">
          {locale.code} {dir} {locale.hourCycle} {locale.numberLocale} {t("common.yes")}
        </span>
      )
    }
    render(
      <I18nProvider translator={translator}>
        <Probe />
      </I18nProvider>,
    )
    expect(screen.getByTestId("probe")).toHaveTextContent("en ltr 12 en Yes")
    act(() => translator.setLocale("dv"))
    expect(screen.getByTestId("probe")).toHaveTextContent(`dv rtl 12 en ${dv.common.yes}`)
  })

  it("follows the translator's conventions and spells the code for Intl", () => {
    const translator = createTranslator({
      locale: "en_GB",
      fallback: "en",
      conventions: { en_GB: { weekStartsOn: 1, hourCycle: 24 } },
    })
    const { result } = renderHook(() => useDateI18n(), {
      wrapper: ({ children }: { children?: React.ReactNode }) => (
        <I18nProvider translator={translator}>{children}</I18nProvider>
      ),
    })
    expect(result.current.locale).toMatchObject({ code: "en-GB", dir: "ltr", weekStartsOn: 1, hourCycle: 24 })
    expect(result.current.locale.dateFns).toBeUndefined()
    act(() => translator.setLocale("dv"))
    expect(result.current.locale.dateFns?.code).toBe("dv")
  })
})

describe("built-in lines", () => {
  const params = (line: string) => new Set([...line.matchAll(/:([A-Za-z]\w*)/g)].map((m) => m[1]))

  it.each(NAMESPACES)("%s: Laravel syntax, and Dhivehi uses only English's placeholders", (ns) => {
    for (const [key, line] of Object.entries(en[ns])) {
      expect(line, `${ns}.${key}`).not.toMatch(/\{[A-Za-z]\w*\}/)
      const dvLine = dv[ns][key]
      expect(dvLine, `${ns}.${key} in Dhivehi`).toBeDefined()
      expect(dvLine, `${ns}.${key} in Dhivehi`).not.toMatch(/\{[A-Za-z]\w*\}/)
      const allowed = params(line)
      for (const name of params(dvLine!)) expect(allowed, `${ns}.${key}: :${name}`).toContain(name)
    }
  })

  it("chooses the right Dhivehi plural form without a Dhivehi plural rule", () => {
    // Laravel has no plural rule for `dv`, so Dhivehi plurals say which counts each form is for.
    expect(chooseMessage(dv.form.changeCount!, 1, "dv")).toBe("ސޭވް ނުކުރާ 1 ބަދަލެއް")
    expect(chooseMessage(dv.form.changeCount!, 2, "dv")).toBe("ސޭވް ނުކުރާ :count ބަދަލު")
    expect(chooseMessage(dv.form.changeCount!, 0, "dv")).toBe("ސޭވް ނުކުރާ :count ބަދަލު")
  })
})
