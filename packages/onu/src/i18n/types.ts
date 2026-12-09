import type { Locale as DateFnsLocale } from "date-fns"

export const NAMESPACES = [
  "common",
  "form",
  "input",
  "date",
  "choice",
  "file",
  "editor",
  "map",
  "chart",
  "listing",
  "overlay",
  "layout",
  "display",
  "thaana",
  "auth",
] as const

/** A group of Onu's built-in lines, loaded into `@javaabu/i18n` as `onu::<namespace>`. */
export type Namespace = (typeof NAMESPACES)[number]

/** Lines of one namespace in Laravel syntax: `:param` placeholders, `one|other` and `{0} …|[1,*] …` plurals. */
export type Lines = Record<string, string>
export type PartialLines = Partial<Record<Namespace, Lines>>

/**
 * Onu's built-in lines for one locale, in the shape `@javaabu/i18n`'s `load()` takes:
 * `load(dv, { locale: "dv" })`, or return it from a loader.
 */
export type OnuLines = Partial<Record<`onu::${Namespace}`, Lines>>

/** Replacements for `:param` placeholders. Numbers are formatted with the locale's number locale. */
export type TranslateParams = Record<string, string | number | null | undefined>

/**
 * Onu's internal translate function: `t("form.required")` reads `onu::form.required` from the
 * `@javaabu/i18n` translator, and a numeric `count` picks the plural form (`trans_choice`).
 */
export type Translate = (key: string, params?: TranslateParams) => string

/** The active locale as components need it, read from `@javaabu/i18n`. */
export interface ActiveLocale {
  /** BCP 47 code for `Intl` and `lang` (`en`, `dv`, `en-GB`). */
  code: string
  dir: "ltr" | "rtl"
  /** 0 = Sunday … 6 = Saturday. */
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Default hour cycle for time pickers. */
  hourCycle: 12 | 24
  /** Locale for `Intl.NumberFormat` (Western digits in Dhivehi, R12.6). */
  numberLocale: string
}

/** `ActiveLocale` with the date-fns locale, for components that format dates. */
export interface ActiveDateLocale extends ActiveLocale {
  /** date-fns locale for month and weekday names; undefined means date-fns's default (`en-US`). */
  dateFns?: DateFnsLocale
}
