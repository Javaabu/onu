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

Wrap the app in `TooltipProvider` (a collapsed `AppSidebar` shows its labels as tooltips) and pass Inertia's `Link` as `linkComponent`. Inertia's `Link` types its `onClick` for any element rather than an anchor, so TypeScript needs a cast:

```tsx
import { Link } from '@inertiajs/react';
import { OnuProvider, TooltipProvider, type LinkComponent } from '@javaabu/onu';

<OnuProvider linkComponent={Link as LinkComponent}>
    <TooltipProvider>…</TooltipProvider>
</OnuProvider>
```

The locale comes from [`@javaabu/i18n`](https://github.com/Javaabu/i18n), which reads it from the page. Render `<html lang dir>` from the Blade root view, so right-to-left pages are correct before React loads and the translator starts in the right locale. Load Onu's Dhivehi lines, and follow locale changes from Inertia visits:

```tsx
// app.tsx
import { load, setLocale, subscribe, syncDocument } from '@javaabu/i18n';
import dv from '@javaabu/onu/locales/dv';

load(dv, { locale: 'dv' });
subscribe(syncDocument);

// in the layout, when the shared `locale` prop changes
React.useEffect(() => setLocale(usePage().props.locale), [usePage().props.locale]);
```

# Next.js App Router

Every Onu component file is marked `"use client"`, so Server Components can render Onu components directly, as long as every prop is serialisable (strings, numbers, elements). Anything that takes a function (`onSubmit`, `onChange`, `linkComponent`) belongs in a `"use client"` file.

Put `ThemeProvider`, `I18nProvider`, `OnuProvider` and `TooltipProvider` in a client component, and render the layout's `<html lang dir>` on the server so right-to-left pages are correct in the first HTML. On the server, a module-level translator would be shared by every request, so give each render tree its own [`@javaabu/i18n`](https://github.com/Javaabu/i18n) translator, with Onu's Dhivehi lines loaded so the server renders Dhivehi:

```tsx
// components/providers.tsx
'use client';

import * as React from 'react';
import { createTranslator } from '@javaabu/i18n';
import { I18nProvider } from '@javaabu/i18n/react';
import { OnuProvider, ThemeProvider, TooltipProvider } from '@javaabu/onu';
import dv from '@javaabu/onu/locales/dv';
import Link from 'next/link';

export function Providers({ locale, children }) {
    const [translator] = React.useState(() => createTranslator({ locale, fallback: 'en' }).load(dv, { locale: 'dv' }));
    React.useEffect(() => translator.setLocale(locale), [translator, locale]);
    return (
        <ThemeProvider>
            <I18nProvider translator={translator}>
                <OnuProvider linkComponent={Link}>
                    <TooltipProvider>{children}</TooltipProvider>
                </OnuProvider>
            </I18nProvider>
        </ThemeProvider>
    );
}
```

Because the package is a client module, `themeScript()` can't be called from a Server Component. Render it from a small client component instead, which puts the script in the server-rendered HTML:

```tsx
// components/theme-script.tsx
'use client';

import { themeScript } from '@javaabu/onu';

export function ThemeScript() {
    return <script dangerouslySetInnerHTML={{ __html: themeScript() }} suppressHydrationWarning />;
}
```

```tsx
// app/layout.tsx (a Server Component)
export default async function RootLayout({ children }) {
    const locale = (await cookies()).get('locale')?.value === 'dv' ? 'dv' : 'en';
    return (
        <html lang={locale} dir={locale === 'dv' ? 'rtl' : 'ltr'} suppressHydrationWarning>
            <head>
                <ThemeScript />
            </head>
            <body>
                <Providers locale={locale}>{children}</Providers>
            </body>
        </html>
    );
}
```

# Inertia validation errors

Inertia puts Laravel's validation errors in `usePage().props.errors`. Pass them to `FormErrorsProvider` (or `Form`'s `errors`) and every field with a matching `name` shows its message:

```tsx
const { errors } = usePage().props;

<FormErrorsProvider errors={errors}>
    <FormField label="Email" name="email">
        <TextInput />
    </FormField>
</FormErrorsProvider>
```
