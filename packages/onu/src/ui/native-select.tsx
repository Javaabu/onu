"use client"

// Vendored from shadcn/ui (radix base, nova style, RTL) by scripts/sync-shadcn.mjs.
// Onu changes are marked with "onu:" comments; keep them when re-syncing.
// onu: "use client" above, because this file reads Onu's context (translations, form field).
import * as React from "react"
import { cn } from "../lib/utils"

// onu: fixed glyphs passed as Icon fallbacks, so primitives work without OnuProvider and the full icon map.
import { ChevronDownIcon } from "lucide-react"
import { Icon } from "../icons/icon"
import { withFormField, type InputFieldProps } from "../components/form/with-form-field"
import { useFormFieldControl } from "../components/form/form-field"

type NativeSelectProps = InputFieldProps & Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default"
}

// onu: Ant field: card background, colorBorder outline, brand border on hover, brand border and a 2px glow on focus.
// onu: allow field props on the native control.
const NativeSelect = /* @__PURE__ */ withFormField(NativeSelectControl)

function NativeSelectControl({
  className,
  size = "default",
  ...rest
}: NativeSelectProps) {
  // onu: wire id/name/aria to an enclosing FormField.
  const props = useFormFieldControl(rest)
  return (
    <div
      className={cn(
        "group/native-select relative w-fit has-[select:disabled]:opacity-50",
        className
      )}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <select
        data-slot="native-select"
        data-size={size}
        className="border-input hover:border-primary-5 placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground focus-visible:border-primary focus-visible:ring-primary/20 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-8 w-full min-w-0 appearance-none rounded-lg border bg-card py-1 pe-8 ps-2.5 text-sm transition-colors select-none focus-visible:ring-2 aria-invalid:ring-3 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-[size=sm]:py-0.5 outline-none disabled:pointer-events-none disabled:cursor-not-allowed"
        {...props}
      />
      <Icon name="chevron-down" fallback={ChevronDownIcon} className="text-muted-foreground top-1/2 end-2.5 size-4 -translate-y-1/2 pointer-events-none absolute select-none"
        aria-hidden="true"
        data-slot="native-select-icon" />
    </div>
  )
}

function NativeSelectOption({
  className,
  ...props
}: React.ComponentProps<"option">) {
  return (
    <option
      data-slot="native-select-option"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  )
}

function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentProps<"optgroup">) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  )
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
