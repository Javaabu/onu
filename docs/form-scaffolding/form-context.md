---
title: Form layout
sidebar_position: 3
---

Share layout settings across a group of fields.

## FormLayoutProvider

Sets the label layout and disabled state for a group of fields. Nested providers override outer ones; a field's own props override both.

```tsx
import { FormLayoutProvider } from "@javaabu/onu"

<FormLayoutProvider labelLayout="inline" disabled={processing}>
  …
</FormLayoutProvider>
```

[`Form`](./form), [`FormGroup`](./form-group) and [`Fieldset`](./fieldset) render one for their `labelLayout` and `disabled` props, so you rarely need it directly.

## Props

| Prop          | Type                    | Default                            | Description                         |
| ------------- | ----------------------- | ---------------------------------- | ----------------------------------- |
| `labelLayout` | `"stacked" \| "inline"` | outer provider, then `OnuProvider` | Label layout for every field inside |
| `disabled`    | `boolean`               | outer provider, then `false`       | Disables every field inside         |
| `children`    | `ReactNode`             |                                    |                                     |

## Helpers

| Export                      | Description                              |
| --------------------------- | ---------------------------------------- |
| `useLabelLayout(explicit?)` | Effective label layout for a field       |
| `useFormDisabled()`         | Disabled state from the nearest provider |

## Accessibility

The provider controls the layout and disabled state of descendant fields.

- **Disabled.** `disabled` sets the native `disabled` attribute on every control, which also removes them from the tab order and from form submission. To keep values readable and focusable (for example while a request is in flight), prefer `readOnly` on the controls.
- **Inline labels** stay real `<label>` elements tied to their control, and fall back to stacked in narrow containers, so a narrow column or a zoomed-in page does not squeeze the control.
