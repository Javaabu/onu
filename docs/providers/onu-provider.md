---
title: OnuProvider
sidebar_position: 1
---

The one root provider: light and dark theme, density, label layout, links, icons and map config. Wrap your app in it once. The locale and direction come from [`@javaabu/i18n`](https://github.com/Javaabu/i18n), not from `OnuProvider` (see [Dhivehi & locales](../guides/dhivehi-and-locales)).

```tsx
import { Link } from "@inertiajs/react"
import { OnuProvider } from "@javaabu/onu"

;<OnuProvider linkComponent={Link} defaultTheme="system">
  <App />
</OnuProvider>
```

`OnuProvider` renders [`ThemeProvider`](./theme-provider) for you, so `useTheme()`, [`ThemeToggle`](../layout-and-navigation/theme-toggle), `themeScript()` and the `localStorage` choice work as before. Pass `theme={false}` when something else owns the theme (next-themes, a fixed `.dark` class on the server).

## Nesting

A nested `OnuProvider` overrides only what it sets and inherits the rest from the one above it: `linkComponent`, `density`, `labelLayout`, `dir`, `icons`, `iconSources`, `maps` and the query client `ApiSelect` falls back to. It never writes to `<html>` (`syncDocument` is off unless you turn it on) and never manages the theme a second time; its theme props are ignored.

```tsx
<OnuProvider linkComponent={Link} density="comfortable">
  <OnuProvider labelLayout="inline">
    {/* Link and comfortable density from the root, inline labels here */}
    <ProfileForm />
  </OnuProvider>
</OnuProvider>
```

For a section in another language, use [`<Locale value="dv">`](./locale), not a nested provider: it renders the element that carries `lang` and `dir`, and its overlays follow it. For a section with another density, use `<Density value="compact">`, which renders the `data-density` attribute the spacing reads; a nested provider's `density` only changes what components read from context.

An app that already wraps `OnuProvider` in `ThemeProvider` keeps working: `OnuProvider` finds the outer theme and leaves it alone.

## Props

| Prop              | Type                                                  | Default       | Description                                                                                         |
| ----------------- | ----------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------- |
| `defaultTheme`    | `"light" \| "dark" \| "system"`                       | `"system"`    | Theme when the user hasn't chosen one                                                               |
| `forcedTheme`     | `"light" \| "dark"`                                   |               | Fix the theme: no persistence, the user's choice is ignored                                         |
| `themeStorageKey` | `string`                                              | `"onu-theme"` | `localStorage` key for the user's choice; pass the same key to `themeScript()`                     |
| `theme`           | `boolean`                                             | `true`        | `false` leaves the theme to the app. Ignored when nested or inside a `ThemeProvider`                |
| `dir`             | `"ltr" \| "rtl"`                                      | from locale   | Override the direction of Onu's components (the `@javaabu/i18n` locale's by default)               |
| `density`         | `"compact" \| "default" \| "comfortable" \| "touch"`  | `"default"`   | Density mode                                                                                        |
| `labelLayout`     | `"stacked" \| "inline"`                               | `"stacked"`   | Default label layout for form fields                                                                |
| `linkComponent`   | `LinkComponent`                                       | `"a"`         | Component used for links, e.g. Inertia's or Next's `Link`                                           |
| `icons`           | `IconMap`                                             | Lucide        | Map semantic icon names to another set (the default Lucide set loads on demand)                    |
| `iconSources`     | `IconSource[]`                                        |               | Icon sources for `DynamicIcon` and the icon picker                                                  |
| `maps`            | `{ googleMapsApiKey, mapId, darkMapId }`              |               | Map config                                                                                          |
| `syncDocument`    | `boolean`                                             | root: `true`  | Set `data-density` on `<html>` so overlays in portals follow it. Off by default in nested providers |

Every prop of a nested provider defaults to the outer provider's value.

Hooks: `useOnu()` (density, label layout, link component, maps), `useLinkComponent()`, `useDirection()` (the direction Onu lays out in, including a `<Locale>` or `dir` override) and `useTheme()`.

## Accessibility

- `OnuProvider` renders no element. Direction reaches Radix's keyboard handling (arrow keys in menus, tabs and sliders) through its `DirectionProvider`.
- `lang` and `dir` on `<html>` are `@javaabu/i18n`'s `syncDocument()` (or your server's) job, so screen readers announce the page in the right language. A `<Locale>` sets them on its own element for a section in another language.
- The theme follows the system setting (`prefers-color-scheme`) until the user chooses, and sets `color-scheme` so native controls and scrollbars match.
