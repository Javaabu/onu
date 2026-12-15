---
title: ThemeProvider
sidebar_position: 2
---

Light / dark / system theme with persistence (R10.3). [`OnuProvider`](./onu-provider) renders it for you, so most apps never use it directly:

```tsx
<OnuProvider defaultTheme="system">
  <App />
</OnuProvider>
```

Use `ThemeProvider` on its own only when the theme must sit above `OnuProvider` (for instance a part of the app without Onu reads `useTheme()`), or for pages without `OnuProvider`. An `OnuProvider` inside a `ThemeProvider` finds it and doesn't manage the theme again, so apps that wrap both keep working.

```tsx
import { ThemeProvider, useTheme } from "@javaabu/onu"

<ThemeProvider defaultTheme="system">
  <OnuProvider>
    <App />
  </OnuProvider>
</ThemeProvider>

function MyToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  return <button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>Toggle</button>
}
```

It sets `class="dark"`, `data-theme` and `color-scheme` on `<html>`, so dialogs and menus in portals follow it. In server-rendered apps, add `themeScript()` to `<head>` to apply the stored theme before the page paints: `<script dangerouslySetInnerHTML={{ __html: themeScript() }} />`. Pass [the same options](../guides/dark-mode) to the script and provider, including `storageKey`, `defaultTheme` and `forcedTheme`.

## Props

| Prop           | Type                            | Default       | Description                                   |
| -------------- | ------------------------------- | ------------- | --------------------------------------------- |
| `defaultTheme` | `"light" \| "dark" \| "system"` | `"system"`    | Theme when nothing is stored                  |
| `forcedTheme`  | `"light" \| "dark"`             |               | Fix the theme, e.g. `"light"` for print pages |
| `storageKey`   | `string`                        | `"onu-theme"` | `localStorage` key                            |

`OnuProvider` takes the same as `defaultTheme`, `forcedTheme` and `themeStorageKey`.

`useTheme()` returns `{ theme, resolvedTheme, setTheme }`. Without a provider it returns a read-only light theme.

## Accessibility

- Follows the system setting (`prefers-color-scheme`) until the user chooses, and live when it changes.
- Sets `color-scheme`, so native form controls and scrollbars match the theme.
- [`ThemeToggle`](../layout-and-navigation/theme-toggle) is the accessible control for changing it.
