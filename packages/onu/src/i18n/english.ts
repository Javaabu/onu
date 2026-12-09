import { translator as sharedTranslator, type Messages, type Translator } from "@javaabu/i18n"

import type { Lines, Namespace, PartialLines } from "./types"

/**
 * English text for the namespaces in use. Every module that has built-in strings
 * registers the English namespaces it needs (`registerEnglish({ form })`) at the top
 * level, so a bundle only carries the English text of the components it imports,
 * instead of the whole English locale.
 *
 * Registering feeds the lines to `@javaabu/i18n` as `onu::<namespace>` English lines: to the
 * shared translator straight away, and to an `I18nProvider`'s own translator once an Onu
 * component renders inside it. Lines the app has already loaded are kept, so app overrides win
 * whichever comes first.
 *
 * The call runs when the module is evaluated, which bundlers keep for every module
 * they include; `english-registry.test.ts` checks each module registers what it uses.
 */
const english: PartialLines = {}

/** Translators that receive the English lines: the shared one, and any an Onu component has rendered with. */
const translators = new Set<Translator>([sharedTranslator])

/** Loads the lines a translator doesn't have yet, so lines the app loaded first stay. */
function feed(target: Translator, lines: PartialLines) {
  const missing: Messages = {}
  let any = false
  for (const ns of Object.keys(lines) as Namespace[]) {
    const group: Messages = {}
    for (const [key, line] of Object.entries(lines[ns] as Lines)) {
      if (target.hasForLocale(`onu::${ns}.${key}`, "en")) continue
      group[key] = line
      any = true
    }
    missing[`onu::${ns}`] = group
  }
  if (any) target.load(missing, { locale: "en" })
}

/** Makes English namespaces available as `onu::` lines of every translator Onu uses. */
export function registerEnglish(lines: PartialLines) {
  Object.assign(english, lines)
  for (const translator of translators) feed(translator, lines)
}

/** Gives a translator the English lines registered so far, and those registered later. */
export function attachTranslator(translator: Translator) {
  if (translators.has(translator)) return
  translators.add(translator)
  feed(translator, english)
}

/** The registered English line for `namespace.key`, the last resort when a translator has no line. */
export function englishLine(key: string): string | undefined {
  const dot = key.indexOf(".")
  return english[key.slice(0, dot) as Namespace]?.[key.slice(dot + 1)]
}
