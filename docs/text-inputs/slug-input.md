---
title: SlugInput
sidebar_position: 16
---

A slug generator, like `slugInput` in [`@javaabu/js-utilities`](https://github.com/Javaabu/js-utilities). While locked, the slug follows a source value (usually the title). Typing in the slug, or pressing the unlock button, switches to manual editing; the lock button generates it again. A preview shows the full URL.

```tsx
import { SlugInput, TextInput } from "@javaabu/onu"

const [title, setTitle] = useState("")

<TextInput label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
<SlugInput label="Slug" name="slug" source={title} prefix="https://example.mv/news/" />
```

When the user types the slug by hand it is normalised as they type: a space (or any other word break) becomes the `separator`, and a trailing one is dropped on blur.

The application chooses the source. Omit `source` for manual editing without a lock button. Pass an empty string for an empty title that should still drive automatic generation.

On an edit page, pass the saved slug as `defaultValue` (or `value`). It then starts unlocked, so editing the title does not change a published URL until the user locks it again.

## Thaana titles

Slugs are generated with [`@sindresorhus/slugify`](https://github.com/sindresorhus/slugify). Thaana is transliterated to Latin first using the common Maldivian romanisation, so Dhivehi titles give readable slugs:

| Title                | Slug                  |
| -------------------- | --------------------- |
| މާލެ ސިޓީ ކައުންސިލް | `maale-sitee-kaunsil` |
| ހުޅުމާލެ 2026        | `hulhumaale-2026`     |
| ދިވެހިރާއްޖެ         | `dhivehiraajje`       |

`toSlug(text, { separator })` and `thaanaToLatin(text)` are exported for use elsewhere (for example on the server through a shared module).

## Props

Supports [field props](../form-scaffolding/form-field) including `label`, `help`, `error`, `labelLayout`, `hideLabel` and `labelAside`.

| Prop            | Type                                        | Default                     | Description                              |
| --------------- | ------------------------------------------- | --------------------------- | ---------------------------------------- |
| `source`        | `string`                                    | omitted                        | Text to generate from                    |
| `value`         | `string`                                    |                             | Controlled slug                          |
| `defaultValue`  | `string`                                    |                             | Initial slug                             |
| `onValueChange` | `(slug: string) => void`                    |                             | Called when the slug changes             |
| `auto`          | `boolean`                                   |                             | Controlled locked/automatic state        |
| `defaultAuto`   | `boolean`                                   | `true` when no initial slug | Start locked                             |
| `onAutoChange`  | `(auto: boolean) => void`                   |                             | Called when locking or unlocking         |
| `prefix`        | `string`                                    |                             | URL shown before the slug in the preview |
| `separator`     | `string`                                    | `"-"`                       | Word separator                           |
| `slugify`       | `(text: string) => string`                  | `toSlug`                    | Custom slug function                     |
| `classNames`    | `{ wrapper, root, input, startAddon, endAddon, toggle, preview }` |                             | Classes for each part                    |

Other [`TextInput`](./text-input) props (`size`, addons, `name`, …) work too; `ref` points at the input. When `readOnly`, the lock button is hidden.

## RTL and Thaana

The slug and the preview are always left-to-right. No `thaana` prop: slugs are Latin.

## Accessibility

- The lock button is named "Generate the slug automatically" and exposes the state with `aria-pressed`. Switching between automatic and manual is announced.
- The URL preview is linked to the input with `aria-describedby`.
