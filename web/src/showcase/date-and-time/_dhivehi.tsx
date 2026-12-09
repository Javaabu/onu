import * as React from "react"
import { Locale } from "@javaabu/onu"

/**
 * A Dhivehi section of an English page: `<Locale value="dv">` puts `lang` and `dir` on the child
 * element, and Onu components inside it (and the overlays they open) read Dhivehi. `App.tsx` loads
 * Onu's Dhivehi lines into the translator.
 */
export function Dhivehi({ children }: { children: React.ReactElement }) {
  return (
    <Locale value="dv" asChild>
      {children}
    </Locale>
  )
}
