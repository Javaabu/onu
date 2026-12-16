"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { useThaanaField, type ThaanaProp } from "../../thaana/use-thaana-field"
import { Textarea as BaseTextarea } from "../../ui/textarea"
import { useFormFieldControl } from "../form/form-field"
import { type InputFieldProps, withFormField } from "../form/with-form-field"
import { ThaanaToggle } from "./thaana-toggle"
import { useMergedRef } from "../../hooks/use-merged-ref"

export interface TextareaProps extends InputFieldProps, React.ComponentProps<"textarea"> {
  thaana?: ThaanaProp
  thaanaToggle?: boolean
  /** Grow with the content (CSS `field-sizing: content` where supported). Default `true`. */
  autoResize?: boolean
  /** Show a character counter; uses `maxLength` when set. */
  showCount?: boolean
  classNames?: { root?: string; textarea?: string; footer?: string }
}

/** Multi-line text input with Thaana support, auto-resize and an optional counter. */
export const Textarea = /* @__PURE__ */ withFormField(TextareaControl)

function TextareaControl({
  thaana,
  thaanaToggle = false,
  autoResize = true,
  showCount = false,
  className,
  classNames,
  ref,
  onChange,
  ...props
}: TextareaProps) {
  const { ref: thaanaRef, fieldProps, active, enabled, toggle } = useThaanaField<HTMLTextAreaElement>(thaana)
  const merged = useMergedRef(thaanaRef, ref)
  const controlProps = useFormFieldControl(props)
  const [typed, setTyped] = React.useState(() => String(props.defaultValue ?? "").length)
  const count = props.value !== undefined ? String(props.value).length : typed

  const showToggle = active && thaanaToggle
  const textarea = (
    <BaseTextarea
      ref={merged}
      className={cn(
        !autoResize && "[field-sizing:fixed]",
        classNames?.textarea,
        !showCount && !showToggle && className,
      )}
      onChange={(e) => {
        setTyped(e.target.value.length)
        onChange?.(e)
      }}
      {...fieldProps}
      {...controlProps}
    />
  )

  if (!showCount && !showToggle) return textarea

  return (
    <div data-slot="textarea-wrapper" className={cn("gap-1 grid", classNames?.root, className)}>
      {textarea}
      <div className={cn("gap-2 text-xs flex items-center justify-between text-muted-foreground", classNames?.footer)}>
        {showToggle ? (
          <ThaanaToggle
            enabled={enabled}
            onToggle={toggle}
            disabled={controlProps.disabled || props.readOnly}
            toggleShortcut={typeof thaana === "object" ? thaana.toggleShortcut : undefined}
          />
        ) : (
          <span />
        )}
        {showCount ? (
          <span data-numeric dir="ltr" aria-live="polite" className="tabular-nums">
            {props.maxLength !== undefined ? `${count} / ${props.maxLength}` : count}
          </span>
        ) : null}
      </div>
    </div>
  )
}
