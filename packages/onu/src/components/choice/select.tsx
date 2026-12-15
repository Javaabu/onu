"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"

import { Icon } from "../../icons/icon"
import { cn } from "../../lib/utils"
import {
  Select as SelectRoot,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../ui/select"
import { useFormField, useFormFieldControl } from "../form/form-field"
import { withFormField, type InputFieldProps } from "../form/with-form-field"
import { useMergedRef } from "../../hooks/use-merged-ref"
import { joinIds } from "./_choice-label"
import { groupOptions, normalizeOptions, type ChoiceOption, type ChoiceOptionInput } from "./options"
import { registerEnglish } from "../../i18n/english"
import { choice as en_choice } from "../../locales/en/choice"
import { useControllableState } from "../../hooks/use-controllable-state"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ choice: en_choice })

type RootProps = React.ComponentProps<typeof SelectPrimitive.Root>
type TriggerProps = Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "dir" | "children" | "ref">

export interface SelectProps
  extends
    InputFieldProps,
    Omit<RootProps, "children" | "value" | "defaultValue" | "onValueChange">,
    Omit<TriggerProps, keyof RootProps> {
  /** Selected value, or `null` for none. */
  value?: string | null
  defaultValue?: string | null
  /**
   * Called with the new value (`null` when cleared) and its option from
   * `options` (`null` when cleared, or with `SelectItem` children).
   */
  onValueChange?: (value: string | null, option: ChoiceOption | null) => void
  /** Options as an array. Alternatively pass `SelectItem` / `SelectGroup` children. */
  options?: ReadonlyArray<ChoiceOptionInput>
  /** Text shown when nothing is selected. */
  placeholder?: string
  /** Show a clear button when a value is set. Hidden on required fields. */
  clearable?: boolean
  size?: "sm" | "default" | "lg"
  /** Where the list opens: over the trigger (`item-aligned`, default) or below it (`popper`). */
  position?: "item-aligned" | "popper"
  /** Ref to the trigger button. */
  ref?: React.Ref<HTMLButtonElement>
  /** Classes for the trigger (the visible field). */
  className?: string
  classNames?: { root?: string; trigger?: string; content?: string; item?: string; clear?: string }
  children?: React.ReactNode
}

const PRIMITIVE_PARTS = new Set<unknown>([
  SelectTrigger,
  SelectContent,
  SelectPrimitive.Trigger,
  SelectPrimitive.Content,
])

/** True when children are a full shadcn composition (trigger + content). */
function isComposed(children: React.ReactNode): boolean {
  let found = false
  React.Children.forEach(children, (child) => {
    if (found || !React.isValidElement(child)) return
    if (PRIMITIVE_PARTS.has(child.type)) found = true
    else if (child.type === React.Fragment) found = isComposed((child.props as { children?: React.ReactNode }).children)
  })
  return found
}

/** Composed selects supply their own trigger. Keep its props and connect it to the same field. */
function wireTrigger(children: React.ReactNode, props: TriggerProps): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (!React.isValidElement<TriggerProps & { children?: React.ReactNode }>(child)) return child
    if (child.type === React.Fragment) return React.cloneElement(child, {}, wireTrigger(child.props.children, props))
    if (child.type !== SelectTrigger && child.type !== SelectPrimitive.Trigger) return child
    return React.cloneElement(child, {
      id: child.props.id ?? props.id,
      "aria-describedby": joinIds(child.props["aria-describedby"], props["aria-describedby"]),
      "aria-invalid": child.props["aria-invalid"] ?? props["aria-invalid"],
      "aria-required": child.props["aria-required"] ?? props["aria-required"],
    })
  })
}

/**
 * A select for short lists (shadcn/Radix select). Pass `options`, or
 * `SelectItem` children; it also accepts the full shadcn composition
 * (`SelectTrigger` + `SelectContent`) unchanged. Optional fields can be cleared.
 */
export const Select = /* @__PURE__ */ withFormField(SelectControl)

function SelectControl({
  options,
  placeholder,
  clearable = false,
  size = "default",
  position = "item-aligned",
  value: valueProp,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  dir,
  name,
  autoComplete,
  disabled: disabledProp,
  required: requiredProp,
  form,
  className,
  classNames,
  children,
  ref,
  ...triggerRest
}: SelectProps) {
  const { t } = useI18n()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const mergedRef = useMergedRef(triggerRef, ref)
  const items = normalizeOptions(options)
  const [value, setValue] = useControllableState<string | null, [ChoiceOption | null]>(
    valueProp,
    defaultValue ?? null,
    onValueChange,
  )
  const select = (next: string | null) => setValue(next, (next !== null && items.find((o) => o.value === next)) || null)
  const field = useFormField()
  const control = useFormFieldControl({
    ...triggerRest,
    name,
    disabled: disabledProp,
    required: requiredProp,
  } as Record<string, unknown>) as TriggerProps & { name?: string; disabled?: boolean; required?: boolean }
  const { name: fieldName, disabled, required, ...triggerProps } = control

  const rootProps = {
    // Radix shows the placeholder for "".
    value: value ?? "",
    onValueChange: (next: string) => select(next || null),
    open,
    defaultOpen,
    onOpenChange,
    dir,
    name: fieldName,
    autoComplete,
    disabled,
    required,
    form,
  }

  if (isComposed(children)) {
    return <SelectRoot {...rootProps}>{field ? wireTrigger(children, triggerProps) : children}</SelectRoot>
  }

  const showClear = clearable && !required && !disabled && value !== null

  return (
    <SelectRoot {...rootProps}>
      <div data-slot="select-field" className={cn("min-w-0 relative w-full", classNames?.root)}>
        <SelectTrigger
          ref={mergedRef}
          size={size === "sm" ? "sm" : "default"}
          data-size={size}
          aria-required={required || undefined}
          {...triggerProps}
          className={cn(
            "touch:min-h-11 data-[size=lg]:h-10 data-[size=lg]:text-base w-full",
            showClear && "*:data-[slot=select-value]:pe-7",
            classNames?.trigger,
            className,
          )}
        >
          <SelectValue placeholder={placeholder ?? t("choice.placeholder")} />
        </SelectTrigger>
        {showClear ? (
          <button
            type="button"
            data-slot="select-clear"
            aria-label={t("choice.clearSelection")}
            onClick={() => {
              select(null)
              triggerRef.current?.focus()
            }}
            className={cn(
              "end-7 size-6 absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
              classNames?.clear,
            )}
          >
            <Icon name="close" className="size-3.5" />
          </button>
        ) : null}
      </div>
      <SelectContent position={position} className={classNames?.content}>
        {children}
        {groupOptions(items).map((group, gi) => {
          const rendered = group.options.map((o) => (
            <SelectItem
              key={o.value}
              value={o.value}
              disabled={o.disabled}
              className={cn("touch:min-h-11", classNames?.item)}
            >
              {o.icon ? <span className="flex shrink-0 items-center">{o.icon}</span> : null}
              {o.label}
            </SelectItem>
          ))
          return group.group ? (
            <SelectGroup key={group.group}>
              <SelectLabel>{group.group}</SelectLabel>
              {rendered}
            </SelectGroup>
          ) : (
            <React.Fragment key={`__${gi}`}>{rendered}</React.Fragment>
          )
        })}
      </SelectContent>
    </SelectRoot>
  )
}
