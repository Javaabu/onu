"use client"

import { useFieldErrors } from "./form-context"
import { Icon } from "../../icons/icon"
import { cn } from "../../lib/utils"
import { toArray } from "../../lib/utils"

export interface FieldErrorsProps extends Omit<React.ComponentProps<"div">, "children"> {
  name?: string
  errors?: string | string[] | null
  /** Show only the first message. Default `false`. */
  firstOnly?: boolean
}

/** Error messages for one field, announced politely to screen readers (R14.7). */
export function FieldErrors({ errors, name, firstOnly, className, ...props }: FieldErrorsProps) {
  const fieldErrors = useFieldErrors(name)
  const list = errors === undefined ? fieldErrors : toArray(errors).filter(Boolean)
  const shown = firstOnly ? list.slice(0, 1) : list
  return (
    <div data-slot="field-errors" aria-live="polite" className={cn("text-sm text-destructive", className)} {...props}>
      {shown.map((message, i) => (
        <p key={`${i}-${message}`} className="gap-1.5 flex items-start">
          <Icon name="error" className="mt-0.5 size-3.5 shrink-0" />
          <span>{message}</span>
        </p>
      ))}
    </div>
  )
}
