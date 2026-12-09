import { dv } from "./dv"
import { en } from "./en"

export { en, dv }
export { BUILT_IN_LOCALES, type BuiltInLocaleCode } from "./base"

/**
 * Both built-in locales' `onu::` lines. Importing this bundles every English and Dhivehi line;
 * load `@javaabu/onu/locales/dv` on its own instead.
 */
export const locales = { en, dv } as const
