---
title: Displaying form errors
sidebar_position: 12
---

Inertia owns the request. Pass each field its message and pass the submit button the current processing state. The Onu adapter in `@javaabu/forms` does this wiring automatically.

```tsx
import { Form as InertiaForm } from "@inertiajs/react"
import { FormField, SubmitButton, TextInput, ValidationSummary } from "@javaabu/onu"

<InertiaForm action="/users" method="post">
  {({ errors, processing }) => (
    <>
      <ValidationSummary errors={errors} />
      <FormField name="email" label="Email" error={errors.email}>
        <TextInput type="email" />
      </FormField>
      <SubmitButton processing={processing}>Save</SubmitButton>
    </>
  )}
</InertiaForm>
```

For a nested field named `contacts[0][email]`, pass `error={errors["contacts.0.email"]}`.
