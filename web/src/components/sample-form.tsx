import { useMemo, useState } from "react"
import { Form, type FormErrors, type FormProps } from "@javaabu/onu"

/** Field errors raised by the sample pages' mock submissions. */
export class SampleFieldError extends Error {
  constructor(
    readonly fields: FormErrors,
    message?: string,
  ) {
    super(message)
  }
}

export function SampleForm({ onSubmit, onError, errors, ...props }: FormProps) {
  const [fields, setFields] = useState<FormErrors>({})
  const displayed = useMemo(() => ({ ...fields, ...errors }), [fields, errors])
  return (
    <Form
      {...props}
      errors={displayed}
      onSubmit={
        onSubmit &&
        ((values, event) => {
          setFields({})
          return onSubmit(values, event)
        })
      }
      onError={(failure) => {
        if (failure instanceof SampleFieldError) setFields(failure.fields)
        onError?.(failure)
      }}
    />
  )
}
