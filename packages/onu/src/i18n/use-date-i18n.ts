"use client"

import * as React from "react"
import { getDateFnsLocale } from "@javaabu/i18n/date-fns"

import type { ActiveDateLocale } from "./types"
import { useI18n, type OnuI18n } from "./use-i18n"

export interface OnuDateI18n extends OnuI18n {
  locale: ActiveDateLocale
}

/**
 * `useI18n()` plus the date-fns locale (`@javaabu/i18n/date-fns`), for components that format
 * dates, so components without dates don't bring Dhivehi date data.
 */
export function useDateI18n(): OnuDateI18n {
  const i18n = useI18n()
  return React.useMemo(
    () => ({
      ...i18n,
      locale: { ...i18n.locale, dateFns: getDateFnsLocale(i18n.translator.getLocale(), i18n.translator) },
    }),
    [i18n],
  )
}
