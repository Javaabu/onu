---
title: RTL
sidebar_position: 5
---

Every Onu component works right-to-left with no extra props.

# Setting the direction

The direction comes from the [`@javaabu/i18n`](https://github.com/Javaabu/i18n) locale: `dv` (and `ar`, `he`, …) is right to left. Onu's components and Radix's `DirectionProvider` follow it, and switch when the locale changes. Set `dir` on `<html>` too, so CSS logical properties and overlays in portals follow it: render it on the server, or let i18n keep it in step:

```tsx
import { setLocale, subscribe, syncDocument } from '@javaabu/i18n';

syncDocument(); // <html lang="dv" dir="rtl">
subscribe(syncDocument); // and again whenever the locale changes
setLocale('dv'); // Onu's components switch to RTL

<OnuProvider dir="rtl">…</OnuProvider>; // force RTL for Onu's components, e.g. English strings laid out RTL
```

`OnuProvider` no longer writes `lang` or `dir` on `<html>`: it only sets `data-density`. A nested `OnuProvider` keeps the outer one's `dir` override unless it sets its own.

# What changes in RTL

- Layout uses logical properties: start/end instead of left/right.
- Directional icons (arrows, chevrons, back/next, undo/redo, send) mirror; others (play, check, logos) do not.
- Arrow keys follow the visual order in tabs, menus, sliders, carousels and calendars.
- Sliders, progress bars, carousels, steppers, timelines, pagination and time axes run right to left.
- Sidebars and sheets use `side="start" | "end"`, which flips with the direction.

Inputs for Latin-only data (email, URL, phone, numbers, codes, OTP) stay left-to-right inside an RTL page. Free text uses `dir="auto"`, and Thaana fields are RTL.

# Writing your own components

Use Tailwind's logical utilities: `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`/`text-end`, `rounded-s-*`/`rounded-e-*`, `border-s`/`border-e`. Onu's ESLint config rejects physical `left`/`right` utilities. For the rare transform that must flip, use the `rtl:` variant: `rtl:-scale-x-100`.

Read the direction with Onu's `useDirection()` (the locale's, or `OnuProvider dir`), or with `useTranslation().direction` from `@javaabu/i18n/react`.
