"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import type { LabelLayout } from "../../providers/onu-provider"
import { FormErrorsProvider, FormLayoutProvider, type FormErrors } from "./form-context"
import { errorEntries, focusFirstInvalid } from "./validation"
import { ValidationSummary } from "./validation-summary"

export interface FormContextValue {
  readonly processing: boolean
  readonly disabled: boolean
  readonly errors: FormErrors
  readonly rootRef: React.RefObject<HTMLElement | null>
}
const FormContext = React.createContext<FormContextValue | null>(null)
export function useOnuForm() {
  return React.useContext(FormContext)
}

interface DisplayProps {
  errors?: FormErrors | null
  processing?: boolean
  labelLayout?: LabelLayout
  disabled?: boolean
  disableWhileProcessing?: boolean
  summary?: boolean
  summaryTitle?: React.ReactNode
  focusOnError?: boolean
  classNames?: { summary?: string }
}
export interface FormScopeProps extends DisplayProps, React.ComponentProps<"div"> {}
export interface FormProps extends DisplayProps, React.ComponentProps<"form"> {}
const EMPTY: FormErrors = {}

function Display({
  element: Root,
  errors,
  processing = false,
  labelLayout,
  disabled = false,
  disableWhileProcessing = true,
  summary = true,
  summaryTitle,
  focusOnError = true,
  className,
  classNames,
  children,
  ref: externalRef,
  ...props
}: DisplayProps &
  React.HTMLAttributes<HTMLElement> & {
    element: "div" | "form"
    ref?: React.Ref<HTMLElement>
  }) {
  const rootRef = React.useRef<HTMLElement>(null)
  const ref = React.useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node
      if (typeof externalRef === "function") return externalRef(node)
      if (externalRef) externalRef.current = node
    },
    [externalRef],
  )
  const effectiveDisabled = disabled || (disableWhileProcessing && processing)
  const messages = errors ?? EMPTY
  const key = JSON.stringify(messages)
  React.useEffect(() => {
    if (
      focusOnError &&
      !effectiveDisabled &&
      errorEntries(messages).length &&
      !focusFirstInvalid(rootRef.current, messages)
    )
      rootRef.current?.querySelector<HTMLElement>("[data-slot=validation-summary]")?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- compare error content across renders.
  }, [key, focusOnError, effectiveDisabled])
  const context = React.useMemo(
    () => ({ rootRef, errors: messages, processing, disabled: effectiveDisabled }),
    [messages, processing, effectiveDisabled],
  )
  return (
    <FormContext.Provider value={context}>
      <FormLayoutProvider labelLayout={labelLayout} disabled={effectiveDisabled}>
        <FormErrorsProvider errors={messages}>
          <Root
            data-slot={Root === "form" ? "form" : "form-scope"}
            {...props}
            ref={ref}
            className={cn("gap-6 grid", className)}
            aria-busy={processing || props["aria-busy"]}
          >
            {summary && (
              <ValidationSummary
                root={rootRef}
                errors={messages}
                title={summaryTitle}
                className={classNames?.summary}
              />
            )}
            {children}
          </Root>
        </FormErrorsProvider>
      </FormLayoutProvider>
    </FormContext.Provider>
  )
}

export function Form(props: FormProps) {
  return <Display element="form" {...props} />
}

export function FormScope(props: FormScopeProps) {
  return <Display element="div" {...props} />
}
