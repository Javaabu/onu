---
title: ThaanaToggle
sidebar_position: 14
---

The button that switches a field between Thaana and Latin typing. Text inputs render it for you with `thaana thaanaToggle`; use it directly with [`useThaanaInput`](../guides/dhivehi#thaana-on-your-own-elements) on custom fields.

```tsx
import { ThaanaToggle } from "@javaabu/onu"
import { useThaanaInput } from "@javaabu/onu/thaana"

function MyField() {
  const { ref, enabled, toggle } = useThaanaInput<HTMLInputElement>()
  return (
    <div className="gap-2 flex">
      <input ref={ref} dir={enabled ? "rtl" : "auto"} />
      <ThaanaToggle enabled={enabled} onToggle={toggle} />
    </div>
  )
}
```

## Props

| Prop        | Type         | Default | Description                       |
| ----------- | ------------ | ------- | --------------------------------- |
| `enabled`   | `boolean`    |         | Whether Thaana typing is on       |
| `onToggle`  | `() => void` |         | Called when the button is pressed |
| `toggleShortcut` | `false \| ThaanaShortcut` | | Pass the keyboard’s shortcut setting to hide the default hint when customised or disabled |
| `className` | `string`     |         | Merged with the button's classes  |
| `classNames` | `{ root, label }` |  | Classes for each part |

Use `disabled` to prevent switching modes. The button is always `type="button"`, so it never submits a form.

## Accessibility

- A toggle button: its state is `aria-pressed` (`true` while Thaana is on) and its name is "Switch between Thaana and Latin typing" (translated, `thaana.toggle`). The visible "ދ" / "A" is `aria-hidden`; the default tooltip includes <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd>. TextInput and Textarea omit this hint when you customise or disable the shortcut.
- Each change is announced through a polite [`LiveRegion`](../accessibility/live-region): "Thaana typing on" / "Latin typing on" (`thaana.on` / `thaana.off`), so the shortcut is heard too.
- Pressing it with the mouse does not take focus away from the field, so users keep typing where they were. It works with <kbd>Enter</kbd> and <kbd>Space</kbd> like any button.
- At least 44×44px on touch screens.
