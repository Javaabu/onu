---
title: TextInput
sidebar_position: 1
---

A single-line text input with optional addons. Built on shadcn's `Input` and `InputGroup`.

```tsx
import { TextInput } from "@javaabu/onu"

<TextInput label="Name" name="name" help="As shown on your ID card" required />
```

Pass `label`, `fieldLabel`, `help` or `error` to render a [FormField](../form-scaffolding/form-field) automatically. The field connects the label, help and errors to the input and inherits the form's layout and disabled state. Keep `error={errors.email}` in place even when the value is undefined so the input and its live region stay mounted.

Without these props, the input stays bare. A surrounding `FormField` takes precedence over field props on the input. A hidden input skips the wrapper and addons.

## Addons

```tsx
<TextInput prepend={<Icon name="search" />} placeholder="Search" />
<TextInput append="MVR" inputMode="decimal" />
```

Use `prepend` for content before the input and `append` for content after it. In RTL, `prepend` appears on the right and `append` on the left.

## Email and URL

`type="email"` and `type="url"` set the matching keyboard on phones (`inputMode`), browser autofill (`autoComplete="email"` / `"url"`), turn off auto-capitalisation, autocorrect and spell check, and keep the input left-to-right. Any of those attributes you pass yourself wins, except `dir`, which is always `ltr`.

```tsx
<TextInput label="Email" name="email" type="email" prepend={<Icon name="mail" />} error={errors.email} required />

<TextInput type="url" placeholder="https://example.mv" />
<TextInput inputMode="url" dir="ltr" placeholder="/news/ferry-schedule" />
```

For a sign-in form, pass `autoComplete="username"` to the email field so password managers pair it with the password field.

Onu preserves the URL when the user leaves the field. Use `Url` from `@javaabu/forms` to add a missing scheme on blur. For an application-specific policy, call `normalizeUrl(value, protocol?)` from `@javaabu/onu` in your handler. It treats `localhost:3000` as a host and port and returns `null` for empty or unsafe input. For site-relative paths, use a text field with `inputMode="url"` to avoid the browser’s absolute URL restriction.

## Props

| Prop           | Type                                    | Default | Description                                               |
| -------------- | --------------------------------------- | ------- | --------------------------------------------------------- |
| `label` | `ReactNode` | | Label linked to the input |
| `help` | `ReactNode` | | Supporting text below the input |
| `error` | `string \| string[] \| null` | | Validation messages |
| `labelLayout` | `"stacked" \| "inline"` | inherited | Label position |
| `hideLabel` | `boolean` | `false` | Keep the label accessible but visually hidden |
| `labelAside` | `ReactNode` | | Beside a stacked label or below an inline control |
| `thaana`       | `ThaanaProp`              | `false` | Enable [Thaana](../guides/thaana) on text and search fields |
| `thaanaToggle` | `boolean`                               | `false` | Show a Thaana/Latin toggle button                         |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | Field height: 28, 32 or 40 px |
| `prepend`   | `ReactNode`                             |         | Content before the input                                  |
| `append`     | `ReactNode`                             |         | Content after the input                                   |
| `classNames`   | `{ field, label, control, help, error, root, input, prepend, append }` |         | Classes for each part                                     |
| `className`    | `string`                                |         | Classes for the input (or the group when addons are used) |

Use `fieldClassName` and `fieldClassNames` to style the [FormField](../form-scaffolding/form-field) wrapper and its parts. `fieldLabel` overrides `label`.

All other `<input>` props are passed to the input, and `ref` points at the `<input>`.

## Accessibility

- Always give the input a label: the `label` prop, a `FormField`, a `<label>`, or `aria-label`.
- Email and URL inputs are always `dir="ltr"`, so the caret and text stay left-to-right inside an RTL form.
