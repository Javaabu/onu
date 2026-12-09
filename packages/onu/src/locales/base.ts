/** Code and native name of the built-in locales, for language switchers. Direction comes from `@javaabu/i18n`. */
export const BUILT_IN_LOCALES = [
  { code: "en", name: "English" },
  { code: "dv", name: "ދިވެހި" },
] as const

export type BuiltInLocaleCode = (typeof BUILT_IN_LOCALES)[number]["code"]
