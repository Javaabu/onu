import { useState } from "react"
import { Form, FormField, SubmitButton, TextInput } from "@javaabu/onu"

// The application owns submission and keeps the active field focusable while saving.
export default function FormEnterHarness() {
  const [status, setStatus] = useState("idle")
  const pending = status === "pending"
  return (
    <Form
      data-status={status}
      onSubmit={(event) => {
        event.preventDefault()
        if (pending) return
        setStatus("pending")
        setTimeout(() => setStatus("success"), 400)
      }}
    >
      <FormField label="Name" name="name">
        <TextInput defaultValue="Aishath" readOnly={pending} />
      </FormField>
      <SubmitButton disabled={pending}>Save</SubmitButton>
    </Form>
  )
}
