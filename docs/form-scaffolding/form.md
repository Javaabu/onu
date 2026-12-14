---
title: Form
sidebar_position: 1
---

A styled native form. Pass native attributes, events and a ref directly to the form.

```tsx
<Form onSubmit={(event) => {
  event.preventDefault()
  save(new FormData(event.currentTarget))
}}>
  <FormField name="name" label="Name"><TextInput /></FormField>
  <SubmitButton>Save</SubmitButton>
</Form>
```

## Props

| Prop | Purpose |
| --- | --- |
| `labelLayout` | Set the label layout for descendant fields. |
| `disabled` | Disable descendant Onu fields. |
| `className` | Customize the grid layout. |

## Accessibility

Use a labelled form and pass field messages to `FormField error`. To provide links to the fields, render a [ValidationSummary](./validation-summary) with explicit errors.

## With Inertia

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
