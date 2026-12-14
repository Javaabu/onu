---
title: TextInput
sidebar_position: 1
---

A single-line text input with optional addons and [Thaana keyboard](../guides/dhivehi#typing-thaana) support. Built on shadcn's `Input` and `InputGroup`.

```tsx
import { TextInput } from "@javaabu/onu"

<TextInput label="Name" name="name" help="As shown on your ID card" required />
```

Pass `label`, `help` or `error` to render a [FormField](../form-scaffolding/form-field) automatically. The field connects the label, help and errors to the input and inherits the form's layout and disabled state. Keep `error={errors.email}` in place even when the value is undefined so the input and its live region stay mounted.

Without these props, the input stays bare. A surrounding `FormField` takes precedence over field props on the input. Hidden inputs always stay bare.

## Thaana

Set `thaana` to type Thaana from a Latin keyboard. The input switches to `dir="rtl"`, `lang="dv"` and the Thaana font. Add `thaanaToggle` for a button that switches between Thaana and Latin (also <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd>). `thaana` and `thaanaToggle` work the same on [`Textarea`](./textarea).

```tsx
<TextInput thaana />
<TextInput thaana thaanaToggle />
<TextInput thaana={{ keymap: 'typewriter', paste: 'transliterate' }} />
```

## Addons

```tsx
<TextInput startAddon={<Icon name="search" />} placeholder="Search" />
<TextInput endAddon="MVR" inputMode="decimal" />
```

Addons sit at the inline start and end, so they swap sides in RTL.

## Email and URL

`type="email"` and `type="url"` set the matching keyboard on phones (`inputMode`), browser autofill (`autoComplete="email"` / `"url"`), turn off auto-capitalisation, autocorrect and spell check, and keep the input left-to-right even on a Dhivehi page (R11.7). Any of those attributes you pass yourself wins, except `dir`, which is always `ltr`. `thaana` and `thaanaToggle` are ignored for these types: addresses are Latin.

```tsx
<TextInput label="Email" name="email" type="email" startAddon={<Icon name="mail" />} error={errors.email} required />

<TextInput type="url" placeholder="example.mv" />
<TextInput type="url" urlProtocol={false} placeholder="/news/ferry-schedule" />
```

For a sign-in form, pass `autoComplete="username"` to the email field so password managers pair it with the password field.

A URL without a scheme gets `urlProtocol` (default `https://`) when the user leaves the field: `javaabu.com` becomes `https://javaabu.com`. The value is set the way a user would type it (a native input event), so `onChange`, controlled state all see it. `urlProtocol={false}` keeps the value as typed, e.g. for site-relative paths. The same rule is exported as `normalizeUrl(value, protocol?)`.

## Props

| Prop           | Type                                    | Default | Description                                               |
| -------------- | --------------------------------------- | ------- | --------------------------------------------------------- |
| `label` | `ReactNode` | | Label linked to the input |
| `help` | `ReactNode` | | Supporting text below the input |
| `error` | `string \| string[] \| null` | | Validation messages |
| `labelLayout` | `"stacked" \| "inline"` | inherited | Label position |
| `hideLabel` | `boolean` | `false` | Keep the label accessible but visually hidden |
| `labelAside` | `ReactNode` | | Beside a stacked label or below an inline control |
| `thaana`       | `boolean \| ThaanaOptions`              | `false` | Type Thaana from a Latin keyboard (not for email and URL) |
| `thaanaToggle` | `boolean`                               | `false` | Show a Thaana/Latin toggle button                         |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | Field height: 28, 32 or 40 px |
| `urlProtocol`  | `string \| false`                       | `"https://"` | `type="url"`: added on blur when the scheme is missing; `false` turns it off |
| `startAddon`   | `ReactNode`                             |         | Content before the input                                  |
| `endAddon`     | `ReactNode`                             |         | Content after the input                                   |
| `classNames`   | `{ field, label, control, help, error, root, input, startAddon, endAddon }` |         | Classes for each part                                     |
| `className`    | `string`                                |         | Classes for the input (or the group when addons are used) |

All other `<input>` props are passed to the input, and `ref` points at the `<input>`.

`ThaanaOptions`: `{ keymap?: 'phonetic' | 'phonetic-hh' | 'typewriter' | Keymap, paste?: 'keep' | 'transliterate', toggleShortcut?: false | { code, altKey?, shiftKey?, ctrlKey?, metaKey? }, defaultEnabled?: boolean }`.

## Accessibility

- Always give the input a label: the `label` prop, a `FormField`, a `<label>`, or `aria-label`.
- Email and URL inputs are always `dir="ltr"`, so the caret and text stay left-to-right inside an RTL form.
- While Thaana is on, the input has `dir="rtl"` and `lang="dv"`, so screen readers can pick a Dhivehi voice and the caret moves right to left. In Latin mode it has `dir="auto"` and no `lang`.
- The keyboard inserts text the way typing does, so the browser's undo and `onChange` keep working. Text composed by a native Thaana keyboard or another IME passes through untouched.
- The Thaana toggle has an accessible name, exposes its state with `aria-pressed`, and announces "Thaana typing on/off". Keep it (`thaanaToggle`) when users may switch with the shortcut, so the change is announced; see [`ThaanaToggle`](./thaana-toggle#accessibility).

| Key                                          | Action                                                |
| -------------------------------------------- | ----------------------------------------------------- |
| <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> | Switch between Thaana and Latin (when `thaana` is on) |
