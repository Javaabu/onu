"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import type { LabelLayout } from "../../providers/onu-provider"
import { FormLayoutProvider } from "./form-context"

export interface FormProps extends React.ComponentProps<"form"> {
  labelLayout?: LabelLayout
  disabled?: boolean
}

export function Form({ labelLayout, disabled, className, ...props }: FormProps) {
  return (
    <FormLayoutProvider labelLayout={labelLayout} disabled={disabled}>
      <form data-slot="form" {...props} className={cn("gap-6 grid", className)} />
    </FormLayoutProvider>
  )
}
