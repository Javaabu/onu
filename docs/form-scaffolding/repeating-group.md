---
title: RepeatingGroup
sidebar_position: 10
---

`RepeatingGroup` displays the rows you supply. Pass callbacks for the actions you want to offer. You decide which rows exist, how to change them, and when to allow each action. Onu handles the layout, buttons, disclosure state, focus and screen reader announcements.

For model binding, old input, nested field names and Laravel errors, use the integrated `RepeatingGroup` from `@javaabu/forms` with the Onu adapter. The example below uses the Onu component directly.

## Displaying an application's rows

This example keeps the collection in the parent. Each row has a stable ID so an edit or move preserves the input's focus and the row's open state.

```tsx
import { useRef, useState } from "react"
import { RepeatingGroup, TextInput } from "@javaabu/onu"

export function FamilyMembers() {
  const nextId = useRef(2)
  const [members, setMembers] = useState([{ id: 1, name: "Aminath" }])

  return (
    <RepeatingGroup
      label="Family members"
      items={members}
      limitsText={`${members.length} / 5`}
      canAdd={members.length < 5}
      canRemove={members.length > 1}
      onAdd={() => setMembers([...members, { id: nextId.current++, name: "" }])}
      onRemove={(index) => setMembers(members.filter((_, i) => i !== index))}
      onMove={(from, to) => {
        const next = members.slice()
        next.splice(from, 1)
        next.splice(to, 0, members[from]!)
        setMembers(next)
      }}
      collapsible
    >
      {({ item, index }) => (
        <TextInput
          label="Name"
          name={`members[${index}][name]`}
          value={item.name}
          onChange={(event) => {
            const name = event.target.value
            setMembers(members.map((row) => (row.id === item.id ? { ...row, name } : row)))
          }}
        />
      )}
    </RepeatingGroup>
  )
}
```

To offer duplication, pass `onDuplicate(index)` and `canDuplicate`. The caller selects which values to copy, assigns a fresh key and inserts the new row. If both Add and Duplicate share a limit, pass the same boolean to `canAdd` and `canDuplicate`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | Required | Current rows, in display order |
| `children` | `({ item, index }) => ReactNode` | Required | Renders a row's content |
| `getKey` | `(item, index) => Key` | `item.id`, then index | Provide a stable unique key for insertions, removals and reordering. Use index keys only for static lists. |
| `onAdd` | `() => void` | | Show Add |
| `onRemove` | `(index) => void` | | Show Remove |
| `onMove` | `(from, to) => void` | | Show Move up and Move down |
| `onDuplicate` | `(index) => void` | | Show Duplicate |
| `canAdd`, `canRemove`, `canDuplicate` | `boolean` | `true` | Enable or disable the corresponding action |
| `disabled` | `boolean` | Form setting | Disable all collection actions. The caller controls the fields inside. |
| `collapsible` | `boolean` | `false` | Toggle each row's contents from its heading |
| `label` | `ReactNode` | | Group title and accessible name |
| `limitsText` | `ReactNode` | | Display-only hint beside the group title |
| `itemLabel` | `(index, item) => ReactNode` | "Item {n}" | Row title. Return `null` to hide the visible text. |
| `addLabel` | `ReactNode` | "Add item" | Add button text |
| `emptyText` | `ReactNode` | "No items yet" | Shown when there are no rows |
| `classNames` | `{ header, list, row, rowHeader, actions, add }` | | Classes for each part |

## Migration from the standalone array API

- Replace `value`, `defaultValue`, `onValueChange` and `createItem` with `items` and explicit callbacks. An omitted callback hides its action. Use `onMove` in place of `reorderable`.
- Resolve `min` and `max` in the collection owner. Pass the resulting capabilities and any translated `limitsText`.
- Move `name`, `nameFormat` and the row's `name(field)` helper to the form layer. The row renderer now receives only `item` and `index`. Use `onRemove` and `canRemove` on the group for the built-in remove button.

## Accessibility

- Give the group a `label` or an `aria-label`. The rows are list items, and every action has a specific name such as “Move item 3 up”.
- Use Tab to navigate and Enter or Space to activate buttons. Reordering works without dragging.
- After the owner adds or duplicates a row, focus moves to the inserted row's first available field. Removal focuses a neighbouring row, then Add or the group when empty. Moving keeps focus on the moved row. A polite live region announces the change.
- Collapsed rows stay mounted and their controls still submit. Native invalid events and Onu field reveal requests open the corresponding row.
- Row buttons have 44px touch targets. On narrow containers the actions wrap underneath the fields.

## Direction and locale

Actions sit at the inline end. Onu translates its built-in labels and announcements. Supply localized text for your own titles, limits and fields.
