/**
 * `@javaabu/onu/locales/dv`: Onu's Dhivehi lines, as `onu::` lines for `@javaabu/i18n`, so only
 * apps that use Dhivehi bundle them. Load them into the translator:
 *
 * ```ts
 * import { load } from "@javaabu/i18n"
 * import dv from "@javaabu/onu/locales/dv"
 *
 * load(dv, { locale: "dv" })
 * ```
 *
 * or return them from a loader: `loader: (locale) => (locale === "dv" ? import("@javaabu/onu/locales/dv") : null)`.
 */
import type { OnuLines } from "../../i18n/types"
import { onuLines } from "../lines"
import { messages } from "./messages"

export const dv: OnuLines = onuLines(messages)

export default dv

export { messages }
