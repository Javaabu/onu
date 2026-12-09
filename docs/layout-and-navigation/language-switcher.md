---
title: LanguageSwitcher
sidebar_position: 21
---

Switches between languages using their **native names** (English, ދިވެހި). Each option carries its own `lang` and `dir`, so screen readers use the right voice (R14.12). Renders as a native select (default), a segmented toggle, or a globe button with a menu.

```tsx
import { setLocale } from "@javaabu/i18n"
import { LanguageSwitcher, OnuProvider } from "@javaabu/onu"

function App() {
  return (
    <OnuProvider>
      <LanguageSwitcher onValueChange={setLocale} />
    </OnuProvider>
  )
}
```

`setLocale` switches the [`@javaabu/i18n`](https://github.com/Javaabu/i18n) translator, which Onu's components follow (load the new locale's lines first, or through a loader). With Laravel, call your locale route in `onValueChange` too (e.g. `router.post('/locale', { locale: code })`).

## Props

| Prop        | Type                             | Default            | Description                               |
| ----------- | -------------------------------- | ------------------ | ----------------------------------------- |
| `value`     | `string`                         | active locale code | Selected language                         |
| `defaultValue` | `string` | | Initial language when uncontrolled; without it, follows the active locale |
| `onValueChange`  | `(code: string) => void`         |                    | Called with the chosen code               |
| `languages` | `{ code, name, dir? }[]`         | built-in locales   | Languages to offer                        |
| `variant`   | `'select' \| 'toggle' \| 'menu'` | `'select'`         | Presentation                              |
| `size`      | `'sm' \| 'default'`              | `'default'`        | Size                                      |
| `showIcon`  | `boolean`                        | `true`             | Show the languages icon (select and menu) |
| `disabled`  | `boolean`                        | `false`            | Disable                                   |
| `id`        | `string`                         | generated          | Id of the select; with `toggle` and `menu`, of the root                          |
| `classNames` | `{ root, icon, label, select, item, content }` |  | Classes for each part |

Other HTML attributes and `ref` go to the root: the wrapper `<div>` with `select`, the button group with `toggle`, the button with `menu`.

## Accessibility

- `select`: a native select with a visually hidden "Language" label; works with every assistive technology and on phones.
- `toggle`: a radio group named "Language".
- `menu`: the button is named "Language: English"; the menu is a radio group and returns focus to the button.

| Key                         | Action                                         |
| --------------------------- | ---------------------------------------------- |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Change language (select, menu)                 |
| <kbd>←</kbd> / <kbd>→</kbd> | Move between options (toggle; mirrored in RTL) |
| <kbd>Escape</kbd>           | Close the menu                                 |
