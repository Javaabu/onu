---
title: Dhivehi & locales
sidebar_position: 6
---

Onu ships English and Dhivehi labels as `onu::<namespace>.<key>` translation lines. Each component registers its own English lines. Locale, direction and formatting come from [`@javaabu/i18n`](https://github.com/Javaabu/i18n).

## Loading Dhivehi

```tsx
import { load, setLocale } from "@javaabu/i18n"
import dv from "@javaabu/onu/locales/dv"

load(dv, { locale: "dv" })
setLocale("dv")
```

If the page already sets `<html lang="dv">`, i18n can read the locale there. To override a built-in line, use i18n's `addLines({ "common.save": "Save changes" }, "en", "onu")`. For request-specific translators, see [Inertia and Next.js](./inertia-and-nextjs).

## A Dhivehi section in an English page

With the Dhivehi lines loaded, wrap the section in [`<Locale value="dv">`](../providers/locale). Its fields, date pickers and overlays use Dhivehi labels and RTL layout. The rest of the page keeps its language. For typing Thaana, enable the [Thaana keyboard](./thaana-input) on free-text fields.

## Fonts

Dhivehi text uses Faruma, with MV Faseyha for headings and bold, both loaded by `tailwind.css`. See [Fonts](./fonts).
