---
title: HiddenInput
sidebar_position: 11
---

Render one native hidden input with a resolved value. Inside a [FormField](../form-scaffolding/form-field), it inherits the field's `id`, `name` and disabled state.

```tsx
import { HiddenInput } from "@javaabu/onu"

<HiddenInput name="island_id" value={42} />
<HiddenInput name="is_featured" value="0" />
<HiddenInput name="tags[]" value="ferry" />
<HiddenInput name="tags[]" value="transport" />
```

## Migrating booleans and arrays

Use `Hidden` from `@javaabu/forms` for model binding, old input, scoped names and array expansion. It follows Blade and renders `true` as `"1"` and `false` as `""`. To preserve the previous Onu encoding of false, pass `value={featured ? "1" : "0"}` explicitly.

```tsx
import { Hidden } from "@javaabu/forms"

<Hidden name="tags" value={["ferry", "transport"]} />
```

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `value` | `string \| number \| null` | Null or omitted values submit an empty string |
| `name` | `string` | Exact native field name, optionally inherited |

Native input props including `id`, `form`, `disabled` and `ref` pass through.

## Accessibility

Hidden inputs are not shown or announced. Use them only for values the user does not need to see.
