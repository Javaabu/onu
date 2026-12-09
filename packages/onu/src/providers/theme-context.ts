import * as React from "react"

export type Theme = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

export interface ThemeContextValue {
  theme: Theme
  resolvedTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
}

/** Set by `ThemeProvider` (on its own or inside `OnuProvider`), so a nested `OnuProvider` leaves the theme alone. */
export const ThemeContext = React.createContext<ThemeContextValue | null>(null)
