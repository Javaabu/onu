---
title: SignaturePad
sidebar_position: 20
---

A signature pad built on [`signature_pad`](https://github.com/szimek/signature_pad). Draw with a finger, pen or mouse; undo the last stroke or clear; the result is a PNG data URL. The canvas resizes with its container (and the device pixel ratio) without losing the drawing. "Type your name" is offered as a keyboard and screen-reader alternative, and also produces a PNG.

It is exported from the media entry point, and needs these optional peer dependencies:

```bash
pnpm add react-easy-crop signature_pad yet-another-react-lightbox media-chrome
```

`@javaabu/onu/media` imports all of these statically, so install them even if you only use `SignaturePad`.

```tsx
import { SignaturePad } from "@javaabu/onu/media"

<SignaturePad label="Applicant signature" onValueChange={setSignature} name="signature" />
```

## Props

Use `fieldLabel` for the visible heading and `label` for the accessible name of the control. Pass `help` and `error` directly. See [field props](../form-scaffolding/form-field).

| Prop                                    | Type                                | Default         | Description                                                   |
| --------------------------------------- | ----------------------------------- | --------------- | ------------------------------------------------------------- |
| `onValueChange`                         | `(dataUrl: string \| null) => void` |                 | Called after each stroke or typed change; `null` when cleared |
| `defaultValue`                          | `string \| null`                    |                 | A saved data URL to start from                                |
| `penColor`                              | `string`                            | `"#000"`        | Ink colour, on screen and in the image                        |
| `backgroundColor`                       | `string`                            | transparent     | Fill of the exported image                                    |
| `minWidth` / `maxWidth`                 | `number`                            | `0.75` / `2.75` | Stroke width range                                            |
| `disabled`                              | `boolean`                           | `false`         | Stop drawing and disable the buttons                          |
| `allowTyped`                            | `boolean`                           | `true`          | Offer "Type your name"                                        |
| `mode` / `defaultMode`                  | `"draw" \| "type"`                  | `"draw"`        | Controlled or initial mode                                    |
| `onModeChange`                          | `(mode: "draw" \| "type") => void`  |                 | Called when the user switches modes                           |
| `thaana`                                | `boolean \| ThaanaOptions`          |                 | Thaana typing for the typed name                              |
| `name`                                  | `string`                            |                 | Submit the data URL via a hidden input                        |
| `label`                                 | `string`                            |                 | Accessible name of the group                                  |
| `classNames`                            | `{ canvas, toolbar, typed }`        |                 | Classes for each part                                         |

Also exported: `renderTypedSignature(text, options?)`.

:::info
The ink is black by default, so the exported image reads on a white document in either theme. In dark mode the canvas is shown inverted (with the hue turned back), so dark ink appears light on screen while the saved image keeps the real colours. A saved signature passed as `defaultValue` is drawn again when the canvas resizes.
:::

## RTL and Thaana

The pad works the same in both directions. The typed name accepts `thaana`, so Dhivehi names can be typed from a Latin keyboard.

## Accessibility

- The canvas has `role="img"` and an accessible name that tells the user they can type their name instead.
- Draw / Type are toggle buttons with `aria-pressed`; Undo and Clear are labelled buttons, 44px on touch screens.
- "Signature captured" and "Signature cleared" are announced.
- The canvas uses `touch-action: none` so drawing does not scroll the page; the buttons are the gesture alternatives (R3.27).

| Key                                 | Action                                                 |
| ----------------------------------- | ------------------------------------------------------ |
| <kbd>Tab</kbd>                      | Move between Draw/Type, the name field and the buttons |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Switch mode, undo or clear                             |
