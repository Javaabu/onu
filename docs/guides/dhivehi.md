---
title: Dhivehi
sidebar_position: 6
---

Onu ships English and Dhivehi labels as `onu::<namespace>.<key>` translation lines. Each component registers its own English lines. Locale, direction and formatting come from [`@javaabu/i18n`](https://github.com/Javaabu/i18n). For typing Dhivehi, free-text fields have a built-in Thaana keyboard.

## Loading Dhivehi

```tsx
import { load, setLocale } from "@javaabu/i18n"
import dv from "@javaabu/onu/locales/dv"

load(dv, { locale: "dv" })
setLocale("dv")
```

If the page already sets `<html lang="dv">`, i18n can read the locale there. To override a built-in line, use i18n's `addLines({ "common.save": "Save changes" }, "en", "onu")`. For request-specific translators, see [Inertia and Next.js](./inertia-and-nextjs).

## A Dhivehi section in an English page

With the Dhivehi lines loaded, wrap the section in [`<Locale value="dv">`](../providers/locale). Its fields, date pickers and overlays use Dhivehi labels and RTL layout. The rest of the page keeps its language. For typing Thaana, enable the [Thaana keyboard](#typing-thaana) on free-text fields.

## Typing Thaana

Onu can type Thaana from a Latin keyboard, so users don't need a Dhivehi keyboard installed. It is a React version of [JTK](https://github.com/jawish/jtk) (Javascript Thaana Keyboard) and uses the same keyboard layouts.

Every component that accepts free text has a `thaana` prop: text inputs, textareas, search boxes, autocomplete, tags, searchable selects, inline edit, the command palette, comment and note composers, the translations editor and the rich text editors.

```tsx
<TextInput thaana />
<TextInput thaana thaanaToggle />   // with a Thaana/Latin button
<Textarea thaana={{ keymap: 'typewriter', paste: 'transliterate' }} />
```

With Thaana on, the field is right-to-left, `lang="dv"`, and uses the Thaana font. Users switch between Thaana and Latin with the toggle button or <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd>. With the toggle rendered, screen readers announce "Thaana typing on" or "Latin typing on".

`TextInput` supports Thaana with its default type, `text` or `search`. Inputs that must hold Latin text (email, password, URL, numbers, phone, OTP, slug, colour) do not offer it.

### Keyboard layouts

| `keymap` | Layout |
|---|---|
| `phonetic` (default) | Phonetic (Segha version), the most common layout |
| `phonetic-hh` | Phonetic (Hassan Hameed version): different alifu, abafili, aabaafili, gaafu and sukun |
| `typewriter` | The standard Thaana typewriter layout |

Pass your own map with `createKeymap(latinKeys, thaanaCharacters)`.

### Options

| Option | Default | Description |
|---|---|---|
| `keymap` | `"phonetic"` | Layout name or a custom keymap |
| `paste` | `"keep"` | `"transliterate"` converts pasted Latin text to Thaana |
| `toggleShortcut` | Alt+Shift+T | `{ code, altKey, shiftKey, ctrlKey, metaKey }`, or `false` |
| `defaultEnabled` | `true` | Start in Thaana mode |

## Thaana on your own elements

```tsx
import { useThaanaInput, attachThaanaKeyboard, transliterate } from '@javaabu/onu/thaana';

function MyField() {
    // `ref` is a callback ref: the keyboard follows the element, even one that mounts later.
    const { ref, enabled, toggle } = useThaanaInput<HTMLInputElement>({ keymap: 'phonetic' });
    return <input ref={ref} dir={enabled ? 'rtl' : 'auto'} lang="dv" />;
}

// Without React
const keyboard = attachThaanaKeyboard(document.querySelector('#name'));
keyboard.setEnabled(false);
keyboard.detach();

// Own the state: with onToggle, Alt+Shift+T asks instead of flipping the mode itself.
const owned = attachThaanaKeyboard(input, { onToggle: (next) => owned.setEnabled(next) });

transliterate('dhivehi'); // "ދހިވެހި"
```

## How the Thaana keyboard works

- Typed characters are converted in the `beforeinput` event, so it works with physical keyboards and on-screen keyboards that send characters directly — including Android, where key codes are not available.
- Predictive keyboards (such as Gboard) that compose whole words are converted when the word is finished.
- If the user already types with a Thaana keyboard or another input method, their text passes through untouched.
- <kbd>Ctrl</kbd>/<kbd>⌘</kbd> shortcuts are never intercepted.
- Text is inserted so the browser's undo still works.
- It works on inputs, textareas and `contenteditable` elements; the editors use a Tiptap extension built on the same keymaps.

## Fonts

Dhivehi text uses Faruma, with MV Faseyha for headings and bold, both loaded by `tailwind.css`. See [Fonts](./fonts).
