---
title: Pagination
sidebar_position: 7
---

Pagination for listings, laid out like Ant Design's: "Showing 26–50 of 312 users" at the start, then numbered pages between the previous and next arrows, then a rows-per-page select (10 / 25 / 50 / 100). Page items are 32px with 6px corners; the current page is outlined in the brand colour. The numbers collapse to "Page 2 of 13" in narrow containers.

```tsx
import { Pagination } from "@javaabu/onu"

<Pagination page={state.page} perPage={state.perPage} total={312} noun={{ one: "user", other: "users" }}
  onPageChange={state.setPage} onPerPageChange={state.setPerPage} />

// Just Previous / Next, with their labels
<Pagination page={page} total={312} numbered={false} onPageChange={setPage} />
```

`Pagination` is exported from `@javaabu/onu` (it replaces the shadcn primitive of the same name there; the primitive stays in `@javaabu/onu/primitives`).

For Laravel paginator responses, use `paginatorProps(response)` from `@javaabu/forms` to supply the pagination props.

## Behaviour

- Previous is disabled on the first page and Next on the last (or when `hasNextPage` is false for an unknown total).
- With numbered pages the previous and next buttons are icon-only (their accessible names stay "Go to previous page" / "Go to next page"). Without a total or with `numbered={false}` they show their labels.
- With `getPageHref`, pages are links rendered with `OnuProvider linkComponent` (Inertia, Next). Plain clicks still call `onPageChange` when given.

## Props

| Prop              | Type                                                 | Default             | Description                           |
| ----------------- | ---------------------------------------------------- | ------------------- | ------------------------------------- |
| `page`            | `number`                                             | `1`                 | Current page                          |
| `perPage`         | `number`                                             | `25`                | Rows per page                         |
| `total`           | `number`                                             |                     | Total rows                            |
| `hasNextPage`     | `boolean`                                            |                     | When the total is unknown             |
| `lastPage` | number | derived from total | Last available page |
| `onPageChange`    | `(page) => void`                                     |                     |                                       |
| `onPerPageChange` | `(perPage) => void`                                  |                     | Shows the rows-per-page select        |
| `perPageOptions`  | `number[]`                                           | `[10, 25, 50, 100]` |                                       |
| `getPageHref`     | `(page) => string \| undefined`                       |                     | Return a URL for a link or `undefined` for a button                 |
| `numbered`        | `boolean`                                            | `true`              | Numbered pages                        |
| `showSummary`     | `boolean`                                            | `true`              | The "Showing …" text                  |
| `noun`            | `{ one, other }`                                     | records             |                                       |
| `disabled`        | `boolean`                                            | `false`             | Disable the controls                  |
| `size`            | `"default" \| "sm"`                                  |                     | `paginationVariants`                  |
| `classNames`      | `{ summary, controls, perPage, pages, button }`      |                     |                                       |

`getPageItems(page, lastPage)` returns the visible page numbers and gaps.

## Accessibility

A `navigation` landmark named "Pagination". The current page has `aria-current="page"`; buttons are named "Go to page 3", "Go to next page". The summary is a polite live region, so page changes are announced. Targets are 44px on touch screens.

## RTL

The arrows and the order mirror in RTL. Numbers use Western digits in Dhivehi (R12.6).
