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

export type SampleValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>
export function sampleValues(form: HTMLFormElement): SampleValues {
  const data = new FormData(form)
  return Object.fromEntries(
    Array.from(new Set(data.keys()), (key) => {
      const values = data.getAll(key)
      return [key, values.length === 1 ? values[0] : values]
    }),
  )
}
type SampleProps = Omit<FormProps, "onSubmit"> & {
  onSubmit?: (values: SampleValues) => unknown
  onSuccess?: () => void
}
export function SampleForm({ onSubmit, onSuccess, processing, errors, ...props }: SampleProps) {
  const [fields, setFields] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const displayed = useMemo(() => ({ ...fields, ...errors }), [fields, errors])
  return (
    <Form
      {...props}
      errors={displayed}
      processing={processing || saving}
      onSubmit={
        onSubmit &&
        (async (event) => {
          event.preventDefault()
          if (saving || processing) return
          const values = sampleValues(event.currentTarget)
          setSaving(true)
          setFields({})
          try {
            await onSubmit(values)
            onSuccess?.()
          } catch (error) {
            if (error instanceof SampleFieldError) setFields(error.fields)
            else throw error
          } finally {
            setSaving(false)
          }
        })
      }
    />
  )
}
