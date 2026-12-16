"use client"

import { useFormFieldControl } from "../form/form-field"

export type HiddenInputValue = string | number | null | undefined

export interface HiddenInputProps extends Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue"> {
  /** One resolved native value. The form owner chooses the name and serialization. */
  value?: HiddenInputValue
}

export function HiddenInput({ value, ...props }: HiddenInputProps) {
  const control = useFormFieldControl(props)
  return <input {...control} type="hidden" data-slot="hidden-input" value={value ?? ""} />
}
