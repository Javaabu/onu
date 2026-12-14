---
title: SubmitButton
sidebar_position: 16
---

A `type="submit"` [`Button`](./button) that shows a spinner while the form is processing and ignores clicks until it finishes, so a form can't be submitted twice.

```tsx
import { Form, SubmitButton } from "@javaabu/onu"

<Form onSubmit={save}>
  …
  <SubmitButton processing={processing}>Save</SubmitButton>
</Form>

// Outside an Onu Form, or with Inertia
<SubmitButton processing={form.processing}>Save</SubmitButton>
```

The default label is "Submit" (translated).

## Props

| Prop         | Type      | Default     | Description                        |
| ------------ | --------- | ----------- | ---------------------------------- |
| `processing` | `boolean` | `false` | Show the spinner and block submits |
| `asChild` | `boolean` |  | Render your element as the button; the spinner goes before its content |

All [`Button`](./button) props except `type` and `loading` are supported (`variant`, `size`, `startIcon`, `loadingText`, …).

## Accessibility

While processing: `aria-busy="true"` and `aria-disabled="true"`. The button stays focusable (it is not `disabled`), so keyboard focus is not lost mid-submit.
