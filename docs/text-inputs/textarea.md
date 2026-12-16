---
title: Textarea
sidebar_position: 12
---

A multi-line text input that grows with its content in browsers supporting `field-sizing: content`. It can also show a character counter.

```tsx
import { Textarea } from '@javaabu/onu';

<Textarea label="Remarks" name="remarks" help="Include delivery instructions." />
<Textarea showCount maxLength={500} />
<Textarea autoResize={false} rows={6} />
```

## Props

Supports [field props](../form-scaffolding/form-field) including `label`, `help`, `error`, `labelLayout`, `hideLabel` and `labelAside`.

| Prop           | Type                         | Default | Description                                         |
| -------------- | ---------------------------- | ------- | --------------------------------------------------- |
| `thaana`       | `ThaanaProp`   | `false` | [Thaana](../guides/thaana) keyboard |
| `thaanaToggle` | `boolean`                    | `false` | Show a Thaana/Latin toggle                          |
| `autoResize`   | `boolean`                    | `true`  | Grow with the content (`field-sizing: content`)     |
| `showCount`    | `boolean`                    | `false` | Show a character counter; uses `maxLength` when set |
| `classNames`   | `{ root, textarea, footer }` |         | Classes for each part                               |

All other `<textarea>` props are passed through, and `ref` points at the `<textarea>`.

:::info

`Textarea` replaces shadcn's primitive of the same name in the main export. The plain primitive is still available from `@javaabu/onu/primitives`.

:::

## Accessibility

The counter is announced politely as it changes. Use `label` for a visible label or `aria-label` for a screen reader label.
