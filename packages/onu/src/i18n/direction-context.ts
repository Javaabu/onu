"use client"

import * as React from "react"

/** `OnuProvider dir`: a direction that overrides the `@javaabu/i18n` locale's for Onu components. */
export const DirectionOverrideContext = React.createContext<"ltr" | "rtl" | undefined>(undefined)
