---
title: Dhivehi & locales
sidebar_position: 6
---

Onu ships with English (`en`) and Dhivehi (`dv`). Every built-in string (button labels, placeholders, screen-reader text, pagination, date pickers) is a translation line, and the locale, direction and formatting conventions come from [`@javaabu/i18n`](https://github.com/Javaabu/i18n), Javaabu's Laravel-compatible translator. Onu has no i18n engine of its own: set the locale on the translator, and Onu's components follow it.

```bash
npm install @javaabu/i18n
```

```tsx
import { load, setLocale, subscribe, syncDocument } from '@javaabu/i18n';
import dv from '@javaabu/onu/locales/dv';

load(dv, { locale: 'dv' }); // Onu's Dhivehi lines
setLocale('dv'); // or let i18n read it from <html lang="dv">
subscribe(syncDocument); // keep <html lang dir> in step

<OnuProvider>…</OnuProvider>;
```

Onu components read the translator from `@javaabu/i18n/react`'s `I18nProvider` when there is one, and the shared translator (the one behind the imported `__()` and `setLocale()`) otherwise. They re-render when its locale or lines change.

# Choosing the locale

- **From the page.** By default the translator takes the locale from `<meta name="locale">`, `<html lang>` and friends, so a Laravel page that renders `<html lang="dv">` is in Dhivehi from the first render.
- **`setLocale('dv')`** switches at once; Onu's components re-render in the new language and direction. Pass `setLocale` to [`LanguageSwitcher`](../layout-and-navigation/language-switcher) as `onValueChange`.
- **A translator per request** (server rendering): create one with `createTranslator({ locale })` and pass it to `<I18nProvider translator={…}>`. See [Inertia and Next.js](./inertia-and-nextjs).

`OnuProvider` has no `locale` prop: the translator is the single source of truth, so your own `__()` calls and Onu's components never disagree. `<html lang dir>` is `@javaabu/i18n`'s job too (`syncDocument()`, or render them on the server); `OnuProvider` only sets `data-density`. `OnuProvider dir` still forces a direction for Onu's components when you need one that differs from the locale's.

# A Dhivehi section in an English page

A multilingual form often has a Dhivehi part next to the English one. Wrap that part in [`<Locale value="dv">`](../providers/locale): Onu's components inside it translate, format dates and numbers, and lay out right to left in Dhivehi, and so do the dialogs, selects and date pickers they open. The translator's locale, `<html lang dir>` and the rest of the page stay English.

```tsx
import { load } from '@javaabu/i18n';
import { Card, DatePicker, FormField, Locale, TextInput } from '@javaabu/onu';
import dv from '@javaabu/onu/locales/dv';

load(dv, { locale: 'dv' }); // the section reads Onu's Dhivehi lines from the translator

<form>
    <FormField label="Name">
        <TextInput name="name_en" />
    </FormField>

    <Locale value="dv" asChild>
        <Card title="ދިވެހި">
            <FormField label="ނަން">
                <TextInput name="name_dv" thaana />
            </FormField>
            <FormField label="އުފަން ތާރީޚު">
                <DatePicker name="dob_dv" /> {/* Dhivehi month names, Dhivehi labels, RTL calendar */}
            </FormField>
        </Card>
    </Locale>
</form>;
```

`<Locale>` passes `dv` to the translator per call, so Onu's Dhivehi lines must be loaded (or come from an i18n loader, which `<Locale>` asks for them). For your own text inside it, pass `useLocaleCode()` as the locale: `__('forms.name', {}, useLocaleCode())`. `OnuProvider` has no locale prop, nested or not: `<Locale>` is the one way to scope a locale.

# Loading Dhivehi

Only apps that use Dhivehi download its text (about 15 kB brotli). Onu's Dhivehi lines are in `@javaabu/onu/locales/dv`, in the shape `load()` takes:

- **Up front:** `load(dv, { locale: 'dv' })`. The first render is already in Dhivehi. Use this when Dhivehi is the main or a common language, and when rendering on the server.
- **On demand,** with an i18n loader, as a separate chunk the first time the locale is `dv`. Strings show in English until the chunk arrives (usually within the first frames):

    ```ts
    import { configure } from '@javaabu/i18n';

    configure({
        loader: (locale) => (locale === 'dv' ? import('@javaabu/onu/locales/dv') : null),
    });
    ```

    An app with its own lines returns both from its loader: `{ ...appLines, ...(await import('@javaabu/onu/locales/dv')).default }`.

- **English needs nothing.** Each component brings the English lines it uses and adds them to the translator as `onu::` lines, so a page with a text field does not carry the strings of the data table, the map or the editor. Keep `en` as the translator's fallback locale (the default) so missing lines fall back to English.

# Onu's lines in the translator

Onu's lines live in the `onu::` namespace, like a Laravel package's: `onu::common.save`, `onu::listing.showing`. They use Laravel's syntax: `:param` placeholders and `|` plurals (`:count file|:count files`, `{0} No results|[1,*] :count results`).

Use them in your own components with `@javaabu/i18n/react`:

```tsx
import { useTranslation } from '@javaabu/i18n/react';

const { __, trans_choice } = useTranslation();
__('onu::common.save');
__('onu::listing.showing', { from: 26, to: 50, total: 312 });
trans_choice('onu::file.filesSelected', 3);
```

`__('onu::…')` finds Onu's English lines in the components your app has loaded. If your own code uses a key from a namespace none of your components use (say `onu::map.zoomIn` without any map component), load the full English set: `load(en, { locale: 'en' })` with `en` from `@javaabu/onu`.

Onu's helpers that take Onu's `t` (`formatDistance`, `formatLatLng`, `trashActions`, `hijriMonthName`, …) get it from `onuTranslate(translator?)`.

# Overriding strings

Override Onu's lines like any Laravel package's, with `addLines()` or `load()`:

```ts
import { addLines, load } from '@javaabu/i18n';

addLines({ 'common.save': 'ރައްކާކުރޭ', 'listing.selected': ':count ޚިޔާރުކުރެވިފައި' }, 'dv', 'onu');
// or
load({ 'onu::common': { save: 'ރައްކާކުރޭ' } }, { locale: 'dv' });
```

Your lines win whichever loads first: Onu only adds the English lines a translator doesn't have yet.

# Adding a locale

A locale is a set of lines and, when it differs from English, conventions. Translate `en` (every Onu line, from `@javaabu/onu`) and load it; missing lines fall back to English:

```ts
import { configure, load } from '@javaabu/i18n';
import { registerDateFnsLocale } from '@javaabu/i18n/date-fns';
import { ar } from 'date-fns/locale/ar';

load(arabicOnuLines, { locale: 'ar' }); // { 'onu::common': { … }, … }
configure({ conventions: { ar: { weekStartsOn: 6, hourCycle: 12, numberLocale: 'ar' } } });
registerDateFnsLocale('ar', ar); // month and weekday names
```

The direction follows the locale (`ar`, `dv`, `he`, … are right to left).

# Dates and numbers

- Dhivehi month and weekday names, AM/PM (މކ / މފ) and relative times ("2 ދުވަސް ކުރިން") come from `@javaabu/i18n/date-fns`'s Dhivehi date-fns locale, since date-fns and browsers have no Dhivehi data.
- Week start, hour cycle and number locale are the locale's conventions in `@javaabu/i18n` (`getConventions()`); date pickers, time pickers, calendars and charts read them.
- Numbers use Western digits, as is standard in the Maldives.
- Hijri dates use the Umm al-Qura calendar (see the Hijri date component).
- Sorting and search use `Intl.Collator`, so Thaana sorts correctly.

## Formatting dates, numbers and amounts yourself

`@javaabu/i18n` formats values the way Onu's components do, in the active locale. Use it for your own text (table cells, cards, summaries) so it matches the components and switches with the locale.

```tsx
import { useFormatCurrency, useFormatNumber } from '@javaabu/i18n/react';
import { useFormatDate } from '@javaabu/i18n/date-fns/react';

function ApplicationSummary({ application }) {
    const formatDate = useFormatDate();
    const formatNumber = useFormatNumber();
    const formatCurrency = useFormatCurrency();
    return (
        <p>
            {formatDate(application.submitted_at)} {/* "Mar 12, 2026" · "12 މާޗު 2026" */}
            {formatDate(application.submitted_at, 'EEEE d MMMM')} {/* any date-fns pattern */}
            {formatNumber(application.pages)} {/* "1,234" (Western digits in Dhivehi too) */}
            {formatCurrency(application.fee)} {/* "MVR 1,250.00" · "ރ. 1,250.00" */}
        </p>
    );
}
```

Outside React, use `formatDate()` from `@javaabu/i18n/date-fns` and `formatNumber()` / `formatCurrency()` from `@javaabu/i18n`. Charts have their own `useChartFormat` in `@javaabu/onu/charts`, with axis and percentage helpers.

# Fonts

Dhivehi text uses Faruma, with MV Faseyha for headings and bold, both loaded by `tailwind.css`. See [Fonts](./fonts).
