import * as React from "react"
import { createTranslator } from "@javaabu/i18n"
import { I18nProvider } from "@javaabu/i18n/react"
import { OnuProvider } from "@javaabu/onu"
import dv from "@javaabu/onu/locales/dv"

/** A Dhivehi translator of its own, so one section of an English page reads in Dhivehi. */
const dvTranslator = createTranslator({ locale: "dv", fallback: "en" }).load(dv, { locale: "dv" })

/**
 * Onu components inside read Dhivehi: an `I18nProvider` with a Dhivehi translator and a nested
 * `OnuProvider` that leaves `<html>` alone. Put `dir="rtl" lang="dv"` on the element inside, so
 * logical utilities flip too.
 */
export function Dhivehi({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider translator={dvTranslator}>
      <OnuProvider dir="rtl" syncDocument={false}>
        {children}
      </OnuProvider>
    </I18nProvider>
  )
}
