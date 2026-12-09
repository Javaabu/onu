import type { OnuLines } from "../../i18n/types"
import { onuLines } from "../lines"
import { messages } from "./messages"

/**
 * Every built-in English line, as `onu::` lines for `@javaabu/i18n`. Apps don't need to load it:
 * each component brings the English lines it uses. Use it to read or copy the full set, e.g. as
 * the starting point of a new locale.
 */
export const en: OnuLines = onuLines(messages)

export { messages }
