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

See [Dhivehi & locales](../guides/dhivehi-and-locales) for loading the built-in labels. For your own translated text, pass the scoped locale from `useLocaleCode()` to i18n’s `__()`.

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
