"use client"

import * as React from "react"

import type { ResolvedTheme, Theme } from "./theme-script"

export interface ThemeContextValue {
  theme: Theme
  resolvedTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
}

/** Set by `ThemeProvider` (on its own or inside `OnuProvider`), so a nested `OnuProvider` leaves the theme alone. */
export const ThemeContext = React.createContext<ThemeContextValue | null>(null)
