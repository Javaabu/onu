---
title: useListingState
sidebar_position: 2
reference: hook
---

State for an index page — search, sort, page, rows per page, filters, view, selection and column visibility — with the rules from REQUIREMENTS §25.6 built in:

- searching, filtering, sorting and changing rows-per-page go back to page 1;
- paging, searching, filtering and sorting clear the selection;
- sorting a column starts ascending, the same column flips the direction, another column starts ascending again;
- pass `value` and `onValueChange` to control the listing. Omit `value` to keep state in memory.

```tsx
const controller = useListingState({ value, onValueChange: setValue })
return <ListingPage state={controller} {...props} />
```

URL synchronization and API query encoding moved to `@javaabu/forms`.

## Options

| Option                    | Type                         | Default | Description                                                  |
| ------------------------- | ---------------------------- | ------- | ------------------------------------------------------------ |
| `value` | `ListingState` | | Controlled listing data |
| `defaultState`            | `Partial<ListingState>`      |         | Initial uncontrolled state                               |
| `onValueChange`                | `(state) => void`            |         | Called after each change (not on mount)                      |
| `defaultSelection`        | `string[]`                   | `[]`    | Selected row ids (never in the URL)                          |
| `defaultColumnVisibility` | `Record<string, boolean>`    | `{}`    | `{ email: false }` hides a column                            |

## Returned controller

| Field                                                     | Type                                                       | Description                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| `search`, `page`, `perPage`                               | `string`, `number`, `number`                               | `page` is 1-based                                                |
| `sort`                                                    | `{ id, desc? } \| null`                                    |                                                                  |
| `filters`                                                 | `FilterValues`                                             | Applied filters, by key                                          |
| `view`                                                    | `string \| undefined`                                      | `table`, `list`, `grid`, `kanban`, …                             |
| `selection` / `columnVisibility`                          | `string[]` / `Record<string, boolean>`                     |                                                                  |
| `activeFilterCount` / `isFiltered`                        | `number` / `boolean`                                       | Badge count; whether a search or filter is applied               |
| `setSearch`, `clearSearch`                                | `(search) => void`, `() => void`                           | Back to page 1, clears the selection                             |
| `toggleSort` / `setSort`                                  | `(id) => void` / `(sort \| null) => void`                  | Same column flips; a new column starts ascending; back to page 1 |
| `setPage`, `setPerPage`                                   | `(n) => void`                                              | Paging clears the selection; `setPerPage` goes back to page 1    |
| `setFilters`, `setFilter`, `removeFilter`, `clearFilters` | replace all / `(key, value \| undefined)` / `(key)` / `()` | Back to page 1, clears the selection                             |
| `setView`                                                 | `(view) => void`                                           |                                                                  |
| `setSelection`, `toggleSelected`, `clearSelection`        | `(ids)` / `(id, selected?)` / `()`                         |                                                                  |
| `setColumnVisibility`                                     | `(visibility) => void`                                     |                                                                  |
| `reset`                                                   | `() => void`                                               | Back to `defaultState`                                           |

## Helpers

- `applyListingState(rows, state, { searchFields?, filterFns?, sortValue?, locale? })` searches, filters, sorts (with `Intl.Collator`, so Thaana sorts correctly) and pages an in-memory array. Returns `{ rows, total }`.
- `isFilterValueEmpty(value)` and `cleanFilters(filters)`.

Filter values are strings, string arrays (multi-select) or `{ field?, from?, to? }` date ranges with `yyyy-MM-dd` dates. Yes/No filters use `"1"` / `"0"`; the deleted-records filter uses `"with"` / `"only"` (absent means hide), like Laravel's `withTrashed` / `onlyTrashed`.

## Accessibility

The hook renders nothing; the listing components you pass it to announce its changes. [`DataTable`](./data-table) announces a new sort ("Sorted by Name, ascending") and [`Pagination`](./pagination)'s "Showing 26–50 of 312" summary is a polite live region, so paging, searching and filtering are heard without moving focus. State changes never move focus themselves.


Use the labelled listing controls to change the current view.
