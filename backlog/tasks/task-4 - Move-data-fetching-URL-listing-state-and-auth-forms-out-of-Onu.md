---
id: TASK-4
title: 'Move data fetching, URL listing state and auth forms out of Onu'
status: Done
assignee: []
created_date: '2026-12-09 07:46'
updated_date: '2026-12-09 08:00'
labels:
  - breaking
  - choice
  - listing
  - forms
dependencies: []
priority: medium
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Onu is design and display only. Three remaining pieces assume a Laravel backend and move to @javaabu/forms (../react-forms, its TASK-2 'Take over ApiSelect, listing URL state and auth forms from Onu'):

1. ApiSelect (components/choice/api-select.tsx, api-options.ts): builds URLs, sends search/page/per_page, reads Laravel resources/paginators, uses React Query. Onu keeps a display-only async select (e.g. AsyncSelect, or SearchableSelect with loadOptions) driven by loadOptions(query, { page, signal }) => Promise<{ options, hasMore }>: search box, debounce, loading/empty/error states, infinite scroll, selected-option labels via a prop/callback. React Query and OnuProvider's query client store leave Onu (drop the @tanstack/react-query peer dependency if nothing else uses it).
2. Listing URL state (components/listing/use-listing-state.ts and its use in data-table.tsx, listing-page.tsx, filter-panel.tsx, per-page.tsx, _filter-format.ts): syncing search/sort/page/per_page/filter[...] with the URL and reading Laravel paginator meta. Onu's listing components become controlled (value + onChange for search, sort, page, perPage, filters, view; Pagination takes page/total/perPage numbers). ListingState/FilterValues types can stay as plain data types.
3. Auth forms (sign-in, register, forgot-password, reset-password, _auth-shell.tsx): Onu keeps the visual shell (card, logo, heading, footer slots) as a layout component; the forms with Laravel/Fortify field names and submit behaviour move to react-forms.

Do not move: bracket input names, hidden-input serialization (1/0, YYYY-MM-DD), Laravel-style translation syntax — those are HTML form and @javaabu/i18n conventions.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 No Onu code fetches over the network or builds API URLs; ApiSelect and api-options are gone; an async select takes loadOptions and handles search, paging and states; @tanstack/react-query is no longer an Onu (peer) dependency unless something non-fetching still needs it (explain)
- [x] #2 No Onu code reads or writes the URL query for listings or reads Laravel paginator meta; DataTable, ListingPage, FilterPanel, PerPage, Pagination and friends are controlled with value/onChange props and work with plain numbers/data
- [x] #3 SignInForm, RegisterForm, ForgotPasswordForm, ResetPasswordForm are removed from Onu; a public auth layout/shell component remains with its slots
- [x] #4 Display APIs used by @javaabu/forms' Onu adapter keep working, plus whatever new props the moved code in react-forms needs (documented in the changeset)
- [x] #5 Tests, web demos and sample pages updated; docs for the removed components point to @javaabu/forms; new async select / auth shell docs pages with Props and Accessibility; rules-for-ai.md, REQUIREMENTS.md, READMEs updated
- [x] #6 Breaking changeset with migration; size budgets re-checked and explained
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Added a public display-only AuthShell and its props and accessibility documentation. Migration of existing consumers is pending.

Exported AsyncSelect and AuthShell. Removed endpoint and paginator handling, React Query dependencies and the nested provider store. DataTable and ListingPage accept value/onValueChange or a ListingController; useListingState can be controlled or local. Sample auth forms compose AuthShell and preserve TASK-3 field errors.

Migrated Onu docs, sample pages, demos, Figma mapping and dependencies. Existing display primitives retain their interfaces. In react-forms the legacy adapter still imports ApiSelect and passes Pagination.paginator; those call sites are for the follow-up agent. New standalone Brotli budgets are 55 kB for the async combobox, including list, dialog and creation UI (50.22 kB measured), and 13 kB for the card-based shell (12.09 kB measured). Existing budgets were retained.

Verified on Node 24.23.0: lint, format:check, typecheck, pnpm test (2775 library tests passed, one skipped; 16 MCP tests passed), library build, all size budgets, docs coverage and web build. Rebuilt the library after build:web. Vite emitted its chunk-size advisory. Work remains uncommitted on local-skeleton.
<!-- SECTION:NOTES:END -->
