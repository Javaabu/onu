---
title: Locale
sidebar_position: 3
---

Scopes a locale to part of a page, as [`Density`](../guides/design-and-density) scopes a density: a Dhivehi section inside an English form, an English address block on a Dhivehi page. The app's locale stays as it is outside it.

```tsx
import { load } from "@javaabu/i18n"
import { Card, DatePicker, FormField, Locale, TextInput } from "@javaabu/onu"
import dv from "@javaabu/onu/locales/dv"

load(dv, { locale: "dv" }) // the scoped locale's Onu lines must be in the translator

;<form>
  <FormField label="Name in English">
    <TextInput name="name_en" />
  </FormField>
  <Locale value="dv" asChild>
    <Card title="ދިވެހި">
      <FormField label="ނަން">
        <TextInput name="name_dv" thaana />
      </FormField>
      <DatePicker name="date_dv" />
    </Card>
  </Locale>
</form>
```

Inside a `<Locale>`:

- **`lang` and `dir`** go on its element (a `<div>`, or the child with `asChild`), so text, logical utilities (`ms-`, `text-start`) and screen readers follow the locale. The direction is the locale's (`rtl` for Dhivehi) unless you pass `dir`.
- **Onu's components** translate, format numbers, dates and amounts, pick the week start and hour cycle, and lay out in that locale. Radix components (menus, sliders, tabs) get the direction for their keyboard handling.
- **Dialogs, popovers, selects, menus, tooltips and date pickers** opened from inside it get its `lang` and `dir` on their content, even though they render in a portal at the end of `<body>`. Overlays opened from outside it keep the page's.
- **Nothing is written to `<html>`**, and the translator's locale doesn't change, so the rest of the page and your own `__()` calls stay in the app's language.

## Loading the scoped locale's lines

`<Locale>` passes its locale to the translator per call (`__(key, replace, "dv")`), so the translator needs Onu's lines for it: `load(dv, { locale: "dv" })` with `import dv from "@javaabu/onu/locales/dv"`. With an i18n loader (`configure({ loader })`), `<Locale>` asks the loader for the locale when it mounts, and the section switches from English once the lines arrive. Lines missing in the locale fall back to the translator's fallback (English).

## Your own text

Your own `__()` and `useFormatDate()` calls read the translator's locale, not the `<Locale>`'s. Pass the scoped locale per call with `useLocaleCode()`:

```tsx
import { useTranslation } from "@javaabu/i18n/react"
import { useLocaleCode } from "@javaabu/onu"

function Heading() {
  const { __ } = useTranslation()
  const locale = useLocaleCode() // "dv" inside <Locale value="dv">, the app's locale elsewhere
  return <h2>{__("forms.dhivehi_details", {}, locale)}</h2>
}
```

## One way to scope a locale

Use `<Locale>` for a section in another language. A nested `OnuProvider` has no locale prop: it renders no element, so it couldn't carry `lang` and `dir`. A whole subtree with its own translator (another set of lines, or per-request rendering) is `@javaabu/i18n`'s `I18nProvider`; wrap it in a `<Locale>` too if it should differ from the page's language.

## Props

| Prop        | Type             | Default     | Description                                                              |
| ----------- | ---------------- | ----------- | ------------------------------------------------------------------------ |
| `value`     | `string`         |             | The locale, as `@javaabu/i18n` knows it: `"dv"`, `"en"`, `"en_GB"`       |
| `dir`       | `"ltr" \| "rtl"` | from locale | Override the direction                                                   |
| `asChild`   | `boolean`        | `false`     | Put `lang` and `dir` on the child element (a `section`, `fieldset`, `Card`) instead of a `div` |
| `className` | `string`         |             | Classes for the element                                                  |

Other HTML attributes and `ref` go to the element. `lang` is the BCP 47 form of `value` (`en_GB` becomes `en-GB`).

`useLocaleCode()` returns the locale Onu's components use at that point: the nearest `<Locale>`'s, or the translator's.

## Accessibility

- `lang` on the element makes screen readers switch voice and pronunciation for the section (WCAG 3.1.2 Language of Parts).
- `dir` makes reading order, caret movement and arrow keys follow the locale; overlays opened from the section carry the same `lang` and `dir`.
- Onu's screen-reader text (close buttons, date picker labels, live announcements) is in the section's language.
