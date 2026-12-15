---
title: FilterPanel
sidebar_position: 4
---

The **Filters** button and its panel: a dropdown on desktop and a bottom sheet on phones. The button shows how many filters are applied.

```tsx
import { FilterPanel, type FilterDefinition } from "@javaabu/onu"

const filters: FilterDefinition[] = [
  {
    type: "select",
    key: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "banned", label: "Banned" },
    ],
  },
  { type: "select", key: "island", label: "Island", options: islands }, // searchable when long
  {
    type: "date-range",
    key: "created",
    label: "Date",
    fields: [
      { value: "created_at", label: "Created" },
      { value: "updated_at", label: "Updated" },
    ],
  },
  { type: "boolean", key: "verified", label: "Verified email" },
  { type: "text", key: "email", label: "Email contains" },
  { type: "trashed", key: "trashed", label: "Deleted records" },
]

<FilterPanel filters={filters} value={state.filters} onApply={state.setFilters} />
```

## Query form

`variant="form"` renders the filters inline instead of behind a button: Ant ProTable's **QueryFilter**, a card-friendly form with labelled fields in a responsive grid (labels end-aligned with a colon from 576px up), and **Reset**, **Filter** and **Expand** / **Collapse** at the end. Only the first `collapsedCount` fields (default 3) show until Expand.

```tsx
<Card padded={false}>
  <FilterPanel variant="form" filters={queryFilters} value={state.filters} onApply={state.setFilters} className="p-6" />
</Card>
```

- Changes are a draft until **Filter** (or <kbd>Enter</kbd>); **Reset** clears this form's fields and keeps any other filters.
- The form follows the applied filters when chips, tabs or Clear all change them.
- Short multi-selects are a dropdown (not a row of checkboxes) so every field stays one line.
- It is a `<form>` named "Filters" (`formLabel` to change it).

[`ListingPage`](listing-page) shows one above its table card when you pass `queryFilters`.

### Server-rendered filter forms

For a classic filter bar that you render yourself (a `GET` form above a server-rendered table), end the form with a [`SubmitButton`](../form-scaffolding/submit-button) and a [`Button`](../form-scaffolding/button) (or a [`LinkButton`](../form-scaffolding/link-button) to the unfiltered URL) rather than a dedicated component. `__` is from `useTranslation()` in `@javaabu/i18n/react`, and reads Onu's `onu::` lines:

```tsx
<form method="get" action="/users" className="gap-3 flex flex-wrap items-end">
  <TextInput label="Name" name="search" />
  <div className="gap-2 flex flex-wrap items-center">
    <SubmitButton processing={processing} startIcon="filter">
      {__("onu::listing.filterSubmit")}
    </SubmitButton>
    <Button variant="ghost" onClick={() => router.get("/users")}>
      {__("onu::listing.filterReset")}
    </Button>
  </div>
</form>
```

`SubmitButton` shows a spinner and `aria-busy` while `processing` and blocks double submits; `listing.filterSubmit` / `listing.filterReset` are the built-in "Filter" / "Reset" strings.

## Behaviour

- Changes in the panel are a draft: the list doesn't change until **Apply**.
- **Cancel**, <kbd>Escape</kbd> or clicking outside close the panel and throw the draft away.
- **Clear all** removes every filter in the panel straight away and closes the panel. The button's count and Clear all cover only the panel's `filters`: tabs and `queryFilters` in the same `value` are left alone.
- Each filter has its own **Clear** link.
- Reopening the panel always shows the filters currently applied.

## Filter types

| `type`       | Control                                                                                                                                 | Value                    |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `select`     | Checkboxes for short lists; a searchable list (shadcn `Popover` + `Command`) for long ones or `searchable`. `multiple: false` picks one | `string[]` (or `string`) |
| `date-range` | A "Date" select when `fields` has several dates, then From / To pickers (shadcn `Calendar`)                                             | `{ field?, from?, to? }` |
| `boolean`    | Any / Yes / No select                                                                                                                   | `"1"` \| `"0"`           |
| `text`       | A text box (`thaana` supported)                                                                                                         | `string`                 |
| `trashed`    | Hide / Include / Only                                                                                                                   | `"with"` \| `"only"`     |
| `custom`     | Your `render({ value, onValueChange, id, labelId, definition })`                                                                             | anything                 |

Every definition also accepts `render` (replace the built-in control) and `format(value)` (the pill text). The filter's label is a `<label for>` the `id` passed to `render`, so a form control with that id is named; for a group or a custom widget, use `aria-labelledby={labelId}`.

## Props

| Prop                    | Type                                                       | Default         | Description                            |
| ----------------------- | ---------------------------------------------------------- | --------------- | -------------------------------------- |
| `filters`               | `FilterDefinition[]`                                       |                 | Filters on offer                       |
| `value`                 | `FilterValues`                                             |                 | Applied filters                        |
| `onApply`               | `(filters) => void`                                        |                 | Apply, and Clear all (the panel's filters removed) |
| `open` / `onOpenChange` | `boolean` / `(open) => void`                               |                 | Controlled open state                  |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled |
| `sheet`                 | `boolean`                                                  | below 768px     | Force the bottom sheet or the dropdown |
| `trigger`               | `ReactNode`                                                | Filters + count | Button content                         |
| `align`                 | `"start" \| "center" \| "end"`                             | `"start"`       | Dropdown alignment                     |
| `variant`               | `"popover" \| "form"`                                      | `"popover"`     | Button and panel, or an inline query form |
| `collapsedCount`        | `number`                                                   | `3`             | Form: fields shown before Expand       |
| `defaultExpanded`       | `boolean`                                                  | `false`         | Form: start expanded                   |
| `formLabel`             | `string`                                                   | "Filters"       | Form: accessible name                  |
| `classNames`            | `{ trigger, badge, content, body, filter, label, footer }` |                 | Classes for each part                  |
| `className`             | `string`                                                   |                 | Added to the trigger (the form with `variant="form"`) |

## Accessibility

The panel is a `dialog` named "Filters"; each filter's control is labelled by its name. The button's name includes the count ("Filters, 2 applied"). Changes to the applied filters are announced ("2 filters applied", "Filters cleared"). Focus returns to the button when the panel closes.

| Key               | Action                                   |
| ----------------- | ---------------------------------------- |
| <kbd>Escape</kbd> | Close without applying                   |
| <kbd>Tab</kbd>    | Move through the filters and the buttons |

## RTL and Thaana

The panel and the bottom sheet mirror in RTL; the calendar follows the locale's week start and month names. Text filters accept `thaana: true`.
