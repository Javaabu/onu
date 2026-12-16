---
title: Lightbox
sidebar_position: 12
---

A full-screen image viewer built on [yet-another-react-lightbox](https://yet-another-react-lightbox.com): keyboard, swipe, pinch/double-tap/wheel zoom, captions and a counter, with a focus trap, focus return, translated labels and mirrored arrows in RTL. Part of the optional media entry. Use [`Gallery`](./gallery) for the thumbnail grid.

```bash
pnpm add react-easy-crop signature_pad yet-another-react-lightbox media-chrome
```

`@javaabu/onu/media` imports all of these statically, so install them even if you only use `Lightbox`.

```tsx
import { Lightbox } from "@javaabu/onu/media"

const [open, setOpen] = React.useState(false)
const [index, setIndex] = React.useState(0)

<Button onClick={() => setOpen(true)}>View photos</Button>
<Lightbox
  open={open}
  onOpenChange={setOpen}
  slides={[{ src: "/photos/1.jpg", alt: "Malé skyline", title: "Malé", description: "From the Hulhumalé ferry" }]}
  index={index}
  onIndexChange={setIndex}
/>
```

:::info

The component imports the library's CSS (`yet-another-react-lightbox/styles.css` and the captions/counter plugin styles). Bundlers such as Vite and Next.js handle this automatically. Colours are bound to Onu tokens through the library's CSS variables, so the viewer follows light and dark mode.

:::

## Props

| Prop            | Type              | Default | Description                                                    |
| --------------- | ----------------- | ------- | -------------------------------------------------------------- |
| `open`          | `boolean`         |         | Controlled open state                                     |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled |
| `onOpenChange`  | `(open) => void`  |         | Called with `false` on close                                   |
| `slides`        | `LightboxSlide[]` |         | `{ src, alt, title?, description?, width?, height?, srcSet? }` |
| `index`         | `number`          |      | Slide to show. Without it, the viewer tracks the slide itself, starting from the first |
| `onIndexChange` | `(index) => void` |         | The slide changed                                              |
| `zoom`          | `boolean`         | `true`  | Zoom plugin                                                    |
| `captions`      | `boolean`         | `true`  | Captions plugin                                                |
| `counter`       | `boolean`         | `true`  | "2 / 8" counter                                                |
| `loop`          | `boolean`         | `false` | Wrap around                                                    |
| `plugins`       | `Plugin[]`        |         | Extra library plugins (thumbnails, slideshow, …)               |
| `className`     | `string`          |         | Class on the viewer root                                       |
| `classNames` | `{ root, icon, counter }` |  | Classes for each part |

## Accessibility

The viewer is a modal dialog ("Image viewer"); slides are announced as "2 of 8"; focus is trapped while open and returns to the element that opened it. Every gesture has a button alternative.

| Key                   | Action                            |
| --------------------- | --------------------------------- |
| <kbd>ArrowRight</kbd> | Next image (previous in RTL)      |
| <kbd>ArrowLeft</kbd>  | Previous image (next in RTL)      |
| <kbd>Escape</kbd>     | Close                             |
| <kbd>Tab</kbd>        | Move between the viewer's buttons |

## Direction and locale

The arrows swap sides and the keys follow the reading direction in RTL (the viewer reads the document's `dir`: set it with `@javaabu/i18n`'s `syncDocument()`). Labels come from the `onu::file` lines.
