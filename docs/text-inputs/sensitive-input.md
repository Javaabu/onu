---
title: SensitiveInput
sidebar_position: 4
---

A read-only display for a secret such as an API key or client secret. It shows only the last few characters (`••••••••7342`), with buttons to reveal the value and to copy it. The masked input contains a fixed number of dots and a suffix. Values no longer than `visibleChars` show only dots.

```tsx
import { SensitiveInput } from "@javaabu/onu"

<SensitiveInput label="Live secret key" value="sk_live_51Hx9aBcDeFgHiJkLmN0pQ7342" />
```

Copy always copies the full secret, even while it is masked. The clipboard API is used where available, with an `execCommand("copy")` fallback for older browsers and non-secure contexts.

## Copy input

With `masked={false}` the value is shown as is, with only the copy button: share links, reference numbers, account numbers. Focusing the input selects the whole value.

It stays monospace unless you pass `mono={false}` (for links and other prose-like values).

```tsx
<SensitiveInput label="Share link" masked={false} mono={false} value="https://portal.gov.mv/track/REF-2026-00451" />

<SensitiveInput masked={false} value="REF-2026-00451" onCopy={() => toast.success("Copied")} />
```

## Props

Supports [field props](../form-scaffolding/form-field) including `label`, `help`, `error`, `labelLayout`, `hideLabel` and `labelAside`.

| Prop               | Type                                    | Default | Description                                            |
| ------------------ | --------------------------------------- | ------- | ------------------------------------------------------ |
| `value`            | `string`                                |         | The secret (required)                                  |
| `masked`           | `boolean`                               | `true`  | Mask the value; `false` shows it with no reveal button |
| `visibleChars`     | `number`                                | `4`     | Trailing characters shown while masked                 |
| `maskLength`       | `number`                                | `8`     | Number of mask dots                                    |
| `revealed`         | `boolean`                               |         | Controlled reveal state                                |
| `defaultRevealed`  | `boolean`                               | `false` | Initial reveal state                                   |
| `onRevealedChange` | `(revealed: boolean) => void`           |         | Called when the reveal button is pressed               |
| `revealable`       | `boolean`                               | `true`  | Show the reveal button                                 |
| `copyable`         | `boolean`                               | `true`  | Show the copy button                                   |
| `onCopy`           | `(value: string) => void`               |         | Called after a successful copy                         |
| `mono`             | `boolean`                               | `true`  | Use the monospace font                                 |
| `endAddon`         | `ReactNode`                             |         | Extra content before the buttons                       |
| `classNames`       | `{ root, input, startAddon, endAddon }` |         | Classes for each part                                  |

Use [`TextInput`](./text-input) props such as `size` and `startAddon` for presentation. This display is always read-only. Neither the mask nor the revealed value is submitted, even inside a named `FormField`.

Also exported: `maskSecret(value, visibleChars?, maskLength?, maskChar?)`.

## RTL and Thaana

Masked, it is always `dir="ltr"`. With `masked={false}` the value keeps the page direction unless you pass `dir` (for example `dir="ltr"` for URLs). Monospace unless `mono={false}`. No `thaana` prop: the value is not editable.

## Accessibility

- The reveal button (masked only) is named "Show value" and exposes its state with `aria-pressed`; "Value shown" / "Value hidden" is announced.
- The copy button is named "Copy" and announces "Copied" (or "Could not copy") in a polite live region.
- Focusing the input selects its text.
- Buttons are 44px on touch screens.
