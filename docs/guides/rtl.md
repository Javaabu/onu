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

# A right-to-left section in a left-to-right page

For a Dhivehi part of an English page (a Dhivehi card in a multilingual form), wrap it in [`<Locale value="dv">`](../providers/locale) rather than changing the page's direction:

```tsx
import { Card, FormField, Locale, TextInput } from '@javaabu/onu';

<form>
    <FormField label="Name">
        <TextInput name="name_en" />
    </FormField>

    <Locale value="dv" asChild>
        <Card title="ދިވެހި">
            <FormField label="ނަން">
                <TextInput name="name_dv" thaana />
            </FormField>
        </Card>
    </Locale>
</form>;
```

`<Locale>` puts `dir="rtl"` and `lang="dv"` on its element, so logical utilities, text and the caret flip inside it, and Radix components inside get the direction for their arrow keys. Dialogs, popovers, selects, menus and date pickers opened from it render in a portal at the end of `<body>`, outside the section, so Onu gives their content the section's `dir` and `lang` too; overlays opened from the rest of the page keep the page's direction. `<html>` is left alone. A nested `OnuProvider dir="rtl"` is not enough on its own: it renders no element, so only Radix's keyboard handling would flip, not the layout.

# What changes in RTL

- Layout uses logical properties: start/end instead of left/right.
- Directional icons (arrows, chevrons, back/next, undo/redo, send) mirror; others (play, check, logos) do not.
- Arrow keys follow the visual order in tabs, menus, sliders, carousels and calendars.
- Sliders, progress bars, carousels, steppers, timelines, pagination and time axes run right to left.
- Sidebars and sheets use `side="start" | "end"`, which flips with the direction.

Inputs for Latin-only data (email, URL, phone, numbers, codes, OTP) stay left-to-right inside an RTL page. Free text uses `dir="auto"`, and Thaana fields are RTL.

# Writing your own components

Use Tailwind's logical utilities: `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`/`text-end`, `rounded-s-*`/`rounded-e-*`, `border-s`/`border-e`. Onu's ESLint config rejects physical `left`/`right` utilities. For the rare transform that must flip, use the `rtl:` variant: `rtl:-scale-x-100`.

Read the direction with Onu's `useDirection()` (the locale's, a `<Locale>`'s, or `OnuProvider dir`), or with `useTranslation().direction` from `@javaabu/i18n/react` (the translator's locale, which ignores a `<Locale>`).
