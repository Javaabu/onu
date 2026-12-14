---
title: Form
sidebar_position: 1
---

Onu displays validation errors and processing state. The application owns submission. With Inertia or `@javaabu/forms`, put `FormScope` inside the form's render prop. Its root is a div.

```tsx
import { Form as InertiaForm } from "@inertiajs/react"
import { FormField, FormScope, SubmitButton, TextInput } from "@javaabu/onu"

<InertiaForm action="/users" method="post">
  {({ errors, processing }) => (
    <FormScope errors={errors} processing={processing}>
      <FormField name="email" label="Email"><TextInput type="email" /></FormField>
      <SubmitButton>Save</SubmitButton>
    </FormScope>
  )}
</InertiaForm>
```

Use Onu's `Form` for a native form. The submit event goes directly to your handler.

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
| `errors` | Field names mapped to messages or message arrays. Bracket and dot paths identify the same field. |
| `processing` | Mark the root busy and show saving controls. |
| `disabled`, `disableWhileProcessing` | Disable Onu fields explicitly or during processing (default). |
| `labelLayout` | Set the layout for descendant fields. |
| `summary`, `summaryTitle` | Show the summary by default and customize its heading. |
| `focusOnError` | Move focus when new errors arrive. Defaults to true. |
| `className`, `classNames.summary` | Style the root and summary. |

Both components forward native props and refs to their root element. Inside either, `useOnuForm()` returns the read-only display context with `processing`, `disabled`, `errors` and `rootRef`. Outside both it returns null.

## Accessibility

The summary links to invalid fields. Errors focus the first invalid field in document order, revealing collapsed fieldsets. During processing the root exposes `aria-busy`.
