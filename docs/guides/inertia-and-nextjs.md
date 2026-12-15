---
title: Inertia & Next.js
sidebar_position: 13
---

Onu is plain React (React 19), so it works in Vite apps, Laravel + Inertia (React) and Next.js.

# Links

Components that render links (link buttons, breadcrumbs, side navigation, pagination, nav tabs, …) use the link component you give `OnuProvider`:

```tsx
// Inertia
import { Link } from '@inertiajs/react';
<OnuProvider linkComponent={Link}>…</OnuProvider>

// Next.js
import Link from 'next/link';
<OnuProvider linkComponent={Link}>…</OnuProvider>
```

Or pass your own element to a single component with `asChild`.

# Laravel + Inertia

Wrap the app in `TooltipProvider` (a collapsed `AppSidebar` shows its labels as tooltips) and pass Inertia's `Link` as `linkComponent`, so the links Onu renders from an `href` (sidebar and menu items, breadcrumbs, pagination, `LinkButton`) make Inertia visits instead of full page loads:

```tsx
import { Link } from '@inertiajs/react';
import { OnuProvider, TooltipProvider } from '@javaabu/onu';

<OnuProvider linkComponent={Link}>
    <TooltipProvider>…</TooltipProvider>
</OnuProvider>
```

The locale comes from [`@javaabu/i18n`](https://github.com/Javaabu/i18n), which reads it from the page. Render `<html lang dir>` from the Blade root view, so right-to-left pages are correct before React loads and the translator starts in the right locale. Load Onu's Dhivehi lines, and follow locale changes from Inertia visits:

```tsx
// app.tsx
import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { load, setLocale, subscribe, syncDocument } from '@javaabu/i18n';
import dv from '@javaabu/onu/locales/dv';

load(dv, { locale: 'dv' });
subscribe(syncDocument);

// Call usePageLocale() in the shared layout.
export function usePageLocale() {
    const { locale } = usePage<{ locale: string }>().props;
    useEffect(() => setLocale(locale), [locale]);
}
```

# Next.js App Router

Every Onu module that needs the browser (state, effects, context) is marked `"use client"`, so Server Components can render Onu components directly, as long as every prop is serialisable (strings, numbers, elements). Anything that takes a function (`onSubmit`, `onChange`, `linkComponent`) belongs in a `"use client"` file. Server Components can call pure helpers such as `cn`, `themeScript`, the `/thaana` conversion functions (`transliterate`, `containsThaana`) and the `/export` builders (`toCsv`).

Put `I18nProvider`, `OnuProvider` (which manages the theme too) and `TooltipProvider` in a client component, and render the layout's `<html lang dir>` on the server so right-to-left pages are correct in the first HTML. On the server, a module-level translator would be shared by every request, so give each render tree its own [`@javaabu/i18n`](https://github.com/Javaabu/i18n) translator, with Onu's Dhivehi lines loaded so the server renders Dhivehi:

```tsx
// components/providers.tsx
'use client';

import * as React from 'react';
import { createTranslator } from '@javaabu/i18n';
import { I18nProvider } from '@javaabu/i18n/react';
import { OnuProvider, TooltipProvider } from '@javaabu/onu';
import dv from '@javaabu/onu/locales/dv';
import Link from 'next/link';

export function Providers({ locale, children }) {
    const [translator] = React.useState(() => createTranslator({ locale, fallback: 'en' }).load(dv, { locale: 'dv' }));
    React.useEffect(() => translator.setLocale(locale), [translator, locale]);
    return (
        <I18nProvider translator={translator}>
            <OnuProvider linkComponent={Link}>
                <TooltipProvider>{children}</TooltipProvider>
            </OnuProvider>
        </I18nProvider>
    );
}
```

Call `themeScript()` in the layout's `<head>` to apply the stored theme before the first paint:

```tsx
// app/layout.tsx (a Server Component)
import { themeScript } from '@javaabu/onu';
import { cookies } from 'next/headers';
import { Providers } from '@/components/providers';

export default async function RootLayout({ children }) {
    const locale = (await cookies()).get('locale')?.value === 'dv' ? 'dv' : 'en';
    return (
        <html lang={locale} dir={locale === 'dv' ? 'rtl' : 'ltr'} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
            </head>
            <body>
                <Providers locale={locale}>{children}</Providers>
            </body>
        </html>
    );
}
```

# Form errors

Pass each field its message to [display form errors](./forms-and-laravel). For Inertia request handling, see [`@javaabu/forms`](https://github.com/Javaabu/react-forms).
