"use client"

import * as React from "react"
import { createTranslator } from "@javaabu/i18n"
import { I18nProvider } from "@javaabu/i18n/react"
import { OnuProvider, ThemeProvider, TooltipProvider } from "@javaabu/onu"
import dv from "@javaabu/onu/locales/dv"
import Link from "next/link"

/**
 * `linkComponent` is a function, which a Server Component can't pass to a client component. Each render tree (each
 * request on the server) gets its own `@javaabu/i18n` translator with Onu's Dhivehi lines loaded, so the server renders
 * the right language; the layout renders `lang` and `dir` on `<html>`.
 */
export function Providers({ locale, children }: { locale: "en" | "dv"; children: React.ReactNode }) {
  const [translator] = React.useState(() => createTranslator({ locale, fallback: "en" }).load(dv, { locale: "dv" }))
  React.useEffect(() => translator.setLocale(locale), [translator, locale])
  return (
    <ThemeProvider>
      <I18nProvider translator={translator}>
        <OnuProvider linkComponent={Link}>
          <TooltipProvider>{children}</TooltipProvider>
        </OnuProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
