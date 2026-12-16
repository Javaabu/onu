"use client"

import * as React from "react"

import { useMergedRef } from "../../hooks/use-merged-ref"
import { cn } from "../../lib/utils"
import { useThaanaField, type ThaanaProp } from "../../thaana/use-thaana-field"
import { Input } from "../../ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../../ui/input-group"
import { type FormFieldProps, useFormFieldControl } from "../form/form-field"
import { type InputFieldProps, withFormField } from "../form/with-form-field"
import { ThaanaToggle } from "./thaana-toggle"

const FIELD_SIZES = { sm: "h-7 text-xs", default: "h-8", lg: "h-10 text-base" } as const

export interface TextInputControlProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** Field height, shared with `NumberInput` and `Select`. Default `default`. */
  size?: keyof typeof FIELD_SIZES
  /** Type Thaana from a Latin keyboard (R13.3). `true` or keyboard options. Only available on text and search fields. */
  thaana?: ThaanaProp
  /** Show a Thaana/Latin toggle button when `thaana` is on (R13.5). */
  thaanaToggle?: boolean
  /** Content before the input (icon, text, button). Rendered at the inline start. */
  startAddon?: React.ReactNode
  /** Content after the input. Rendered at the inline end. */
  endAddon?: React.ReactNode
  classNames?: { root?: string; input?: string; startAddon?: string; endAddon?: string }
}

export interface TextInputProps extends TextInputControlProps, InputFieldProps {
  classNames?: TextInputControlProps["classNames"] & FormFieldProps["classNames"] & { field?: string }
}

/** The props `TextInput` passes on to the `<input>`. */
type InputProps = Omit<
  TextInputControlProps,
  "thaana" | "thaanaToggle" | "startAddon" | "endAddon" | "className" | "classNames" | "ref"
>

/**
 * Email and URL fields: the matching keyboard on phones, autofill, no
 * autocorrect, and always left-to-right, even on a Dhivehi page (R11.7).
 */
function latinProps(props: InputProps): InputProps {
  const type = props.type as "email" | "url"
  return {
    ...props,
    inputMode: props.inputMode ?? type,
    autoComplete: props.autoComplete ?? type,
    autoCapitalize: props.autoCapitalize ?? "none",
    autoCorrect: props.autoCorrect ?? "off",
    spellCheck: props.spellCheck ?? false,
    dir: "ltr",
  }
}

/** Supply field props for a complete field, or use the control on its own. */
export const TextInput = /* @__PURE__ */ withFormField<TextInputProps>(TextInputControl, {
  useClassNames: true,
  skipHidden: true,
})

function TextInputControl({
  thaana,
  thaanaToggle = false,
  startAddon,
  endAddon,
  size = "default",
  className,
  classNames,
  ref,
  ...props
}: TextInputControlProps) {
  const type = props.type?.toLowerCase() || "text"
  const latin = type === "email" || type === "url"
  const {
    ref: thaanaRef,
    fieldProps,
    active,
    enabled,
    toggle,
  } = useThaanaField<HTMLInputElement>(type === "text" || type === "search" ? thaana : undefined)
  const merged = useMergedRef(thaanaRef, ref)
  const controlProps = useFormFieldControl(latin ? latinProps({ ...props, type }) : props)
  const showToggle = active && thaanaToggle
  const end =
    showToggle || endAddon ? (
      <>
        {endAddon}
        {showToggle ? (
          <ThaanaToggle
            enabled={enabled}
            onToggle={toggle}
            disabled={controlProps.disabled || props.readOnly}
            toggleShortcut={typeof thaana === "object" ? thaana.toggleShortcut : undefined}
          />
        ) : null}
      </>
    ) : null

  if (type === "hidden" || (!startAddon && !end)) {
    return (
      <Input
        ref={merged}
        data-slot="input"
        className={cn(FIELD_SIZES[size], classNames?.input, className)}
        {...fieldProps}
        {...controlProps}
      />
    )
  }

  return (
    <InputGroup
      className={cn(FIELD_SIZES[size], classNames?.root, className)}
      data-disabled={controlProps.disabled || undefined}
    >
      {startAddon ? (
        <InputGroupAddon align="inline-start" className={classNames?.startAddon}>
          {startAddon}
        </InputGroupAddon>
      ) : null}
      <InputGroupInput ref={merged} className={classNames?.input} {...fieldProps} {...controlProps} />
      {end ? (
        <InputGroupAddon align="inline-end" className={classNames?.endAddon}>
          {end}
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}
