"use client"

import * as React from "react"

import { useOnu, type LabelLayout } from "../../providers/onu-provider"

/** Field errors keyed by field name, using dot notation (`items.0.name`). */
export type FormErrors = Record<string, string[] | string | undefined>

interface FormLayoutContextValue {
  labelLayout?: LabelLayout
  disabled?: boolean
}

const FormLayoutContext = React.createContext<FormLayoutContextValue>({})

export interface FormLayoutProviderProps extends FormLayoutContextValue {
  children?: React.ReactNode
}

/** Sets the label layout (and disabled state) for every field inside (R3.32). Nested providers win. */
export function FormLayoutProvider({ children, labelLayout, disabled }: FormLayoutProviderProps) {
  const parent = React.useContext(FormLayoutContext)
  const value = React.useMemo(
    () => ({ labelLayout: labelLayout ?? parent.labelLayout, disabled: disabled ?? parent.disabled }),
    [labelLayout, disabled, parent.labelLayout, parent.disabled],
  )
  return <FormLayoutContext.Provider value={value}>{children}</FormLayoutContext.Provider>
}

/** Effective label layout: explicit prop → nearest form/fieldset → OnuProvider default. */
export function useLabelLayout(explicit?: LabelLayout): LabelLayout {
  const { labelLayout } = React.useContext(FormLayoutContext)
  const { labelLayout: global } = useOnu()
  return explicit ?? labelLayout ?? global
}

/** Grid classes for inline labels (label column beside the control from `@md` up), shared with `SkeletonField`. */
export const INLINE_FIELD_GRID =
  "@md/form-field:grid-cols-[var(--onu-label-width)_minmax(0,1fr)] @md/form-field:gap-x-4"

export function useFormDisabled() {
  return React.useContext(FormLayoutContext).disabled ?? false
}
