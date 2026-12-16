"use client"

import * as React from "react"

import { FormField, type FormFieldProps, useFormField } from "./form-field"

/** Presentation shared by standalone controls. Native input props stay on the control. */
export interface InputFieldProps extends Pick<
  FormFieldProps,
  "label" | "help" | "error" | "labelLayout" | "hideLabel" | "labelAside"
> {
  /** Outer label for controls that already use label for their own caption. */
  fieldLabel?: React.ReactNode
  fieldClassName?: string
  fieldClassNames?: FormFieldProps["classNames"]
}

interface ControlProps extends InputFieldProps {
  type?: string
  id?: string
  name?: string
  required?: boolean
  disabled?: boolean
  classNames?: FormFieldProps["classNames"] & { field?: string }
}

/** Keep the control's hooks below the provider and its public type (including generics) intact. */
export function withFormField<P extends object>(
  Control: (props: P) => React.ReactElement | null,
  {
    preserveLabel = false,
    useClassNames = false,
    skipHidden = false,
  }: {
    preserveLabel?: boolean
    useClassNames?: boolean
    skipHidden?: boolean
  } = {},
) {
  return function FieldControl(props: P) {
    const parent = useFormField()
    const {
      fieldLabel,
      label,
      help,
      error,
      labelLayout,
      hideLabel,
      labelAside,
      fieldClassName,
      fieldClassNames,
      ...rest
    } = props as P & ControlProps
    const control = <Control {...((preserveLabel ? { ...rest, label } : rest) as P)} />
    // Test presence, not truthiness: error={errors.name} must never remount an uncontrolled input.
    if (
      parent ||
      (skipHidden && rest.type?.toLowerCase() === "hidden") ||
      !("fieldLabel" in props || (!preserveLabel && "label" in props) || "help" in props || "error" in props)
    ) {
      return control
    }
    const { id, name, required, disabled, classNames } = rest
    return (
      <FormField
        id={id}
        name={name}
        required={required}
        disabled={disabled}
        label={fieldLabel ?? (preserveLabel ? undefined : label)}
        help={help}
        error={error}
        labelLayout={labelLayout}
        hideLabel={hideLabel}
        labelAside={labelAside}
        className={fieldClassName ?? (useClassNames ? classNames?.field : undefined)}
        classNames={fieldClassNames ?? (useClassNames ? classNames : undefined)}
      >
        {control}
      </FormField>
    )
  }
}
