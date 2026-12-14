---
title: OtpInput
sidebar_position: 15
---

A one-time code input built on shadcn's `input-otp`. It shows one slot per character, uses the numeric keyboard on phones, sets `autocomplete="one-time-code"` so iOS and Android offer the code from SMS, accepts pasted codes (spaces and dashes are removed), and calls `onComplete` with the finished code. The application decides whether to submit.

```tsx
import { useRef } from "react"
import { OtpInput } from "@javaabu/onu"

function VerifyCode() {
  const form = useRef<HTMLFormElement>(null)
  return (
    <form ref={form} method="post" action="/verify">
      <OtpInput name="code" label="Verification code" onComplete={() => form.current?.requestSubmit()} />
    </form>
  )
}
```

```tsx
<OtpInput length={4} size="lg" onComplete={(code) => checkVoucher(code)} />
<OtpInput groupSize={3} />                    // 123–456
<OtpInput length={8} groupSize={4} alphanumeric />
```

## Sizes

`size="sm" | "default" | "lg"` sets the slot size (variants exported as `otpSlotVariants`). Slots are at least 44px on touch screens.

## Props

Supports [field props](../form-scaffolding/form-field) including `label`, `help`, `error`, `labelLayout`, `hideLabel` and `labelAside`.

| Prop            | Type                               | Default     | Description                               |
| --------------- | ---------------------------------- | ----------- | ----------------------------------------- |
| `length`        | `number`                           | `6`         | Number of characters                      |
| `groupSize`     | `number`                           |             | Split slots into groups with a separator  |
| `value`         | `string`                           |             | Controlled value                          |
| `defaultValue`  | `string`                           | `""`        | Initial value                             |
| `onValueChange` | `(value: string) => void`          |             | Called on every change                    |
| `onComplete`    | `(code: string) => void`           |             | Called when every slot is filled          |
| `alphanumeric`  | `boolean`                          | `false`     | Allow letters (uses the text keyboard)    |
| `size`          | `"sm" \| "default" \| "lg"`        | `"default"` | Slot size                                 |
| `classNames`    | `{ root, group, slot, separator }` |             | Classes for each part                     |

Other `<input>` props (`name`, `disabled`, `aria-*`) go to the underlying input, and `ref` points at it. Also exported: `cleanOtpPaste(text)`.

## RTL and Thaana

The slots are always left-to-right, so codes read the same as in the SMS. No `thaana` prop.

## Accessibility

- A single real `<input>` holds the code, so screen readers read it as one field. Pass `label` for a visible label. The default accessible name is "One-time code" from the locale.
- Messages passed to `error` set `aria-invalid` on the input and outline every slot.

| Key                                       | Action                        |
| ----------------------------------------- | ----------------------------- |
| Digits                                    | Fill the next slot            |
| <kbd>Backspace</kbd>                      | Delete the previous character |
| <kbd>←</kbd> / <kbd>→</kbd>               | Move between slots            |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>V</kbd> | Paste a whole code            |
