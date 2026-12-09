import type { Lines, Namespace, OnuLines } from "../i18n/types"

/** Namespaced lines (`{ form: … }`) in `@javaabu/i18n`'s `load()` shape (`{ "onu::form": … }`). */
export function onuLines(messages: Partial<Record<Namespace, Lines>>): OnuLines {
  return Object.fromEntries(Object.entries(messages).map(([ns, lines]) => [`onu::${ns}`, lines]))
}
