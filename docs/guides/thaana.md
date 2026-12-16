---
title: Typing Thaana
sidebar_position: 7
---

Pass `thaana` to a free-text field to type Dhivehi on a Latin keyboard. This works in any page language. To translate the interface too, see [Dhivehi](./dhivehi).

```tsx
import { TextInput, Textarea } from "@javaabu/onu"

<TextInput label="Name" thaana />
<Textarea label="Remarks" thaana thaanaToggle />
```

[TextInput](../text-inputs/text-input) supports the keyboard when `type` is omitted or set to `"text"` or `"search"`. Other types ignore both keyboard props. Fields for passwords, numbers, phone numbers, OTPs, slugs and colours keep their usual input.

## Switching between Thaana and Latin

Press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> to switch modes. On fields that offer `thaanaToggle`, set it alongside `thaana` to give touch and keyboard users a visible button. The [toggle](../text-inputs/thaana-toggle) exposes its state through `aria-pressed` and announces mode changes in a polite live region. Disabled and read-only text inputs and textareas disable both the button and the shortcut.

In Thaana mode, the field uses the Thaana font, `dir="rtl"` and `lang="dv"`, so screen readers can select a Dhivehi voice. In Latin mode the keyboard sets `dir="auto"` and removes the language override.

To start in Latin and let users switch, pass an options object.

```tsx
<TextInput label="Name" thaana={{ defaultEnabled: false }} thaanaToggle />
```

## Options

The `ThaanaProp` type from `@javaabu/onu/thaana` accepts a boolean or an options object. Use `true` for the defaults or `false` to turn off the keyboard.

```tsx
<Textarea label="Notes" thaana={{ keymap: "typewriter", paste: "transliterate" }} />
```

| Option | Default | Description |
|---|---|---|
| `keymap` | `"phonetic"` | Layout name or a custom keymap |
| `paste` | `"keep"` | `"transliterate"` converts pasted Latin text to Thaana |
| `toggleShortcut` | Alt+Shift+T | `{ code, altKey?, shiftKey?, ctrlKey?, metaKey? }`, or `false` |
| `defaultEnabled` | `true` | Start in Thaana mode |

## Keyboard layouts

Onu uses the layouts from [JTK](https://github.com/jawish/jtk) (JavaScript Thaana Keyboard).

| `keymap` | Layout |
|---|---|
| `phonetic` (default) | Phonetic (Segha version), the most common layout |
| `phonetic-hh` | Phonetic (Hassan Hameed version): different alifu, abafili, aabaafili, gaafu and sukun |
| `typewriter` | The standard Thaana typewriter layout |

Import `createKeymap` from `@javaabu/onu/thaana` to build a custom map with `createKeymap(latinKeys, thaanaCharacters)`.

## Search fields and editors

- Use `thaana` on search fields such as [SearchBox](../listing-pages/search-box) and [SearchableSelect](../choice-inputs/searchable-select). [ListingPage](../listing-pages/listing-page) and [MediaLister](../files-and-media/media-lister) call this prop `searchThaana`.
- [TranslationsEditor](../rich-content/translations-editor) enables the keyboard by default for its Dhivehi column.
- [WysiwygEditor](../rich-content/wysiwyg-editor) and [BlockEditor](../rich-content/block-editor) use the [ThaanaKeyboard extension](../rich-content/thaana-keyboard) for Tiptap. It inserts text through editor transactions so undo and redo work. Use the toolbar toggle to switch modes.

```tsx
<WysiwygEditor thaana={{ keymap: "typewriter", defaultEnabled: false }} />
```

## Thaana on your own elements

```tsx
import { useThaanaInput, attachThaanaKeyboard, transliterate } from '@javaabu/onu/thaana';

function MyField() {
    // `ref` is a callback ref: the keyboard follows the element, even one that mounts later.
    const { ref, enabled } = useThaanaInput<HTMLInputElement>({ keymap: 'phonetic' });
    return <input ref={ref} dir={enabled ? 'rtl' : 'auto'} lang={enabled ? "dv" : undefined} />;
}

// Without React, given an input element
const keyboard = attachThaanaKeyboard(input);
keyboard.setEnabled(false);
keyboard.detach();

// Own the state: with onToggle, Alt+Shift+T asks instead of flipping the mode itself.
const owned = attachThaanaKeyboard(input, { onToggle: (next) => owned.setEnabled(next) });
owned.detach();

transliterate('dhivehi'); // "ދހިވެހި"
```

## How the Thaana keyboard works

- Typed characters are converted in the `beforeinput` event, so it works with physical keyboards and on-screen keyboards that send characters directly — including Android, where key codes are not available.
- Predictive keyboards (such as Gboard) that compose whole words are converted when the word is finished.
- If the user already types with a Thaana keyboard or another input method, their text passes through untouched.
- <kbd>Ctrl</kbd>/<kbd>⌘</kbd> shortcuts are never intercepted.
- Text is inserted so browser undo and React’s `onChange` still work.
- It works on inputs, textareas and `contenteditable` elements; the editors use a Tiptap extension built on the same keymaps.
