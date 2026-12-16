---
title: SubmitButton
sidebar_position: 16
---

A [`Button`](../general/button) with `type="submit"` and a translated default label. Pass `processing` to show a spinner and ignore clicks on this button.

```tsx
import { Form, SubmitButton } from "@javaabu/onu"

<Form onSubmit={save}>
  …
  <SubmitButton processing={processing}>Save</SubmitButton>
</Form>

// Outside an Onu Form, or with Inertia
<SubmitButton processing={form.processing}>Save</SubmitButton>
```

The default label is “Submit” in English. Onu maps `processing` to the button’s `loading` state. Your form handler owns the request and must guard against duplicate submissions from other buttons or calls to `requestSubmit()`.

With [React Forms and the Onu adapter](../guides/form-component-boundaries), use `<Submit>Save</Submit>` from `@javaabu/forms`. It reads the form’s processing state automatically. The React Forms `Form` guards against repeat submissions while a client-side request is pending.

## Props

| Prop         | Type      | Default     | Description                        |
| ------------ | --------- | ----------- | ---------------------------------- |
| `processing` | `boolean` | `false` | Show the spinner and ignore clicks on this button |
| `asChild` | `boolean` | `false` | Render your own submit button with the spinner before its content |

All [`Button`](../general/button) props except `type` and `loading` are supported (`variant`, `size`, `startIcon`, `loadingText`, …).

## Accessibility

While processing, the button sets `aria-busy="true"` and `aria-disabled="true"` and stays focusable to preserve keyboard focus.
