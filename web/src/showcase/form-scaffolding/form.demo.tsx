import * as React from "react"
import {
  Form,
  ValidationSummary,
  Fieldset,
  FormGroup,
  SubmitButton,
  TextInput,
  Textarea,
  type FormErrors,
} from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Form",
  group: "Form scaffolding",
  order: 1,
  description: "Native submission with explicit field errors, processing and a validation summary.",
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function FormDemo() {
  const [saving, setSaving] = React.useState(false)
  const [fields, setFields] = React.useState<FormErrors>({})
  const [result, setResult] = React.useState<string | null>(null)
  const [inertiaErrors, setInertiaErrors] = React.useState<FormErrors | null>(null)
  const [processing, setProcessing] = React.useState(false)

  return (
    <DemoPage>
      <DemoSection
        title="Async submit with server validation"
        description="Submit with an email ending in @taken.mv to see an email error."
        className="max-w-2xl grid"
      >
        <Form
          disabled={saving}
          noValidate
          onSubmit={async (event) => {
            event.preventDefault()
            const values = Object.fromEntries(new FormData(event.currentTarget))
            setSaving(true)
            setFields({})
            setResult(null)
            await wait(1200)
            setSaving(false)
            const email = String(values.email ?? "")
            if (email.endsWith("@taken.mv") || !values.name) {
              return setFields({
                ...(!values.name ? { name: ["The name field is required."] } : {}),
                ...(email.endsWith("@taken.mv") ? { email: ["The email has already been taken."] } : {}),
              })
            }
            setResult(`Saved ${values.name}`)
          }}
        >
          <ValidationSummary errors={fields} />
          <FormGroup columns={2}>
            <TextInput label="Full name" name="name" error={fields.name} required placeholder="Aishath Shifa" />
            <TextInput
              label="Email"
              name="email"
              error={fields.email}
              required
              type="email"
              defaultValue="shifa@taken.mv"
              dir="ltr"
            />
            <TextInput label="ނަން (ދިވެހިން)" name="name_dv" fieldClassName="col-span-full" thaana />
          </FormGroup>
          <Fieldset legend="Address" description="Permanent address as registered." collapsible defaultOpen={false}>
            <FormGroup columns={2}>
              <TextInput label="Island" name="island" defaultValue="Hulhumalé" />
              <TextInput label="House" name="house" defaultValue="Ma. Fehi Villa" />
            </FormGroup>
          </Fieldset>
          <div className="gap-3 flex flex-wrap items-center">
            <SubmitButton processing={saving} startIcon="save">
              Save
            </SubmitButton>
            {result ? (
              <span role="status" className="text-sm text-success">
                {result}
              </span>
            ) : null}
          </div>
        </Form>
      </DemoSection>

      <DemoSection
        title="Controlled errors and processing (Inertia style)"
        description="errors and processing come from outside, e.g. Inertia's useForm."
        className="max-w-2xl grid"
      >
        <Form
          labelLayout="inline"
          onSubmit={async (event) => {
            event.preventDefault()
            setProcessing(true)
            await wait(900)
            setProcessing(false)
            setInertiaErrors({ amount: "The amount must be at least MVR 100." })
          }}
        >
          <TextInput
            label="Amount (MVR)"
            name="amount"
            error={inertiaErrors?.amount}
            help="Minimum MVR 100."
            inputMode="decimal"
            defaultValue="50"
            dir="ltr"
          />
          <Textarea label="Remarks" name="remarks" placeholder="Optional" />
          <div>
            <SubmitButton processing={processing}>Pay</SubmitButton>
          </div>
        </Form>
      </DemoSection>

      <DemoSection title="Nested field errors" className="max-w-2xl grid">
        <Form>
          <TextInput error="The item name is required." label="First item" name="items[0][name]" />
          <div>
            <SubmitButton />
          </div>
        </Form>
      </DemoSection>

      <DemoSection title="Disabled" className="max-w-2xl grid">
        <Form disabled>
          <TextInput label="Reference" name="ref" defaultValue="APP-2026-0042" />
        </Form>
      </DemoSection>
    </DemoPage>
  )
}
