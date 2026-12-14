import { createContext, useContext, useMemo, useState } from "react"
import {
  Form,
  ValidationSummary,
  FormField,
  SubmitButton,
  SaveBar,
  type FormErrors,
  type FormProps,
} from "@javaabu/onu"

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
  errors?: FormErrors | null
  processing?: boolean
  summary?: boolean
  summaryTitle?: React.ReactNode
  onSuccess?: () => void
}
export function SampleForm({
  onSubmit,
  onSuccess,
  processing,
  errors,
  summary = true,
  summaryTitle,
  children,
  ...props
}: SampleProps) {
  const [fields, setFields] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const displayed = useMemo(() => ({ ...fields, ...errors }), [fields, errors])
  return (
    <SampleState.Provider value={{ errors: displayed, processing: !!processing || saving }}>
      <Form
        {...props}
        disabled={props.disabled || processing || saving}
        aria-busy={processing || saving || props["aria-busy"]}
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
      >
        {summary && <ValidationSummary errors={displayed} title={summaryTitle} />}
        {children}
      </Form>
    </SampleState.Provider>
  )
}

const SampleState = createContext<{ errors: FormErrors; processing: boolean }>({ errors: {}, processing: false })
export function useSampleErrors() {
  return useContext(SampleState).errors
}
export function SampleFormField(props: React.ComponentProps<typeof FormField>) {
  const errors = useSampleErrors()
  return <FormField {...props} error={props.error ?? (props.name ? errors[props.name] : undefined)} />
}
export function SampleSubmitButton(props: React.ComponentProps<typeof SubmitButton>) {
  const { processing } = useContext(SampleState)
  return <SubmitButton processing={processing} {...props} />
}
export function SampleSaveBar(props: React.ComponentProps<typeof SaveBar>) {
  const { processing } = useContext(SampleState)
  return <SaveBar saving={processing || undefined} {...props} />
}
