---
title: Dark mode
sidebar_position: 3
---

Every Onu component has a dark variant. Dark mode turns on when an ancestor has the `dark` class or `data-theme="dark"`, so it works with any toggling approach.

`OnuProvider` handles it for you: light, dark or following the system, remembered in `localStorage`.

```tsx
import { OnuProvider, ThemeToggle, useTheme } from '@javaabu/onu';

<OnuProvider defaultTheme="system">
    <App />
</OnuProvider>

function MyToggle() {
    const { theme, resolvedTheme, setTheme } = useTheme();
    return <button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>Toggle</button>;
}
```

| `OnuProvider` prop | Default | Description |
|---|---|---|
| `defaultTheme` | `"system"` | Theme when nothing is stored |
| `forcedTheme` | | Fix the theme, e.g. `"light"` for print pages |
| `themeStorageKey` | `"onu-theme"` | `localStorage` key |
| `theme` | `true` | `false` leaves the theme to your app (next-themes, a class rendered on the server) |

A nested `OnuProvider` doesn't manage the theme again. [`ThemeProvider`](../providers/theme-provider) is still exported (its key prop is `storageKey`) for the rare app that needs the theme above `OnuProvider`; an `OnuProvider` inside it leaves the theme to it.

The provider sets `class="dark"`, `data-theme` and `color-scheme` on `<html>`, so dialogs and menus in portals follow it. A choice made in another tab applies here too.

When server-rendered, the provider hydrates with `defaultTheme` (the server can't read `localStorage`) and switches to the stored theme straight after hydration, so the markup matches and controls such as `ThemeToggle` show the stored choice.

In server-rendered apps, add `themeScript()` to `<head>` to apply the stored theme before the page paints:

```tsx
<script dangerouslySetInnerHTML={{ __html: themeScript() }} />
```

Match the script’s `defaultTheme` and `forcedTheme` to the provider. Pass `OnuProvider`’s `themeStorageKey` as `storageKey` to the script. Both the provider and script fall back to `defaultTheme` for invalid stored values.

```tsx
<script dangerouslySetInnerHTML={{ __html: themeScript({ defaultTheme: 'dark', storageKey: 'app-theme' }) }} />
```

In your own styles use Tailwind's `dark:` variant, which Onu configures for both the class and the attribute.
