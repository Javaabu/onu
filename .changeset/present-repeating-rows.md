---
"@javaabu/onu": major
---

`RepeatingGroup` now renders required `items` and shows only the actions with callbacks. Replace the standalone array API (`value`, `defaultValue`, `onValueChange`, `createItem`) with externally managed rows and `onAdd`, `onRemove`, `onMove` or `onDuplicate`. Pass `canAdd`, `canRemove`, `canDuplicate` and `limitsText` instead of `min` and `max`. Omit `onMove` to hide reordering. The form layer owns field names and the row renderer receives only `item` and `index`. Use stable row IDs or `getKey` to preserve focus and optional `collapsible` state as rows move.
