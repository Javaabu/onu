"use client"

import * as React from "react"

import type { FilterValue, FilterValues, ListingSort } from "./listing-types"

/** Everything that decides which rows an index page shows (§25.6). */
export interface ListingState {
  search: string
  sort: ListingSort | null
  /** 1-based page number. */
  page: number
  perPage: number
  filters: FilterValues
  /** Current view of a view switcher (`table`, `list`, `grid`, `kanban`, …). */
  view?: string
}

export const DEFAULT_PER_PAGE_OPTIONS = [10, 25, 50, 100]

export interface UseListingStateOptions {
  value?: ListingState
  defaultState?: Partial<ListingState>
  /** Called after every change, e.g. to fetch the page from an API. */
  onValueChange?: (state: ListingState) => void
  /** Initial selection (row ids). Selection is never put in the URL. */
  defaultSelection?: string[]
  /** Initial column visibility (`{ email: false }` hides a column). */
  defaultColumnVisibility?: Record<string, boolean>
}

/** State plus the actions that keep §25.6's rules (reset page, clear selection, …). */
export interface ListingController extends ListingState {
  selection: string[]
  columnVisibility: Record<string, boolean>
  /** Number of applied filters (for the Filters button badge). */
  activeFilterCount: number
  /** True when a search or filter is applied. */
  isFiltered: boolean
  setSearch: (search: string) => void
  /** Sort by a column. The same column flips the direction; a new column starts ascending. */
  toggleSort: (id: string) => void
  setSort: (sort: ListingSort | null) => void
  setPage: (page: number) => void
  setPerPage: (perPage: number) => void
  /** Replace all filters (the filters panel's Apply). */
  setFilters: (filters: FilterValues) => void
  setFilter: (key: string, value: FilterValue | undefined) => void
  removeFilter: (key: string) => void
  clearFilters: () => void
  clearSearch: () => void
  setView: (view: string) => void
  setSelection: (ids: string[]) => void
  toggleSelected: (id: string, selected?: boolean) => void
  clearSelection: () => void
  setColumnVisibility: (visibility: Record<string, boolean>) => void
  /** Back to the default state. */
  reset: () => void
}

/** True when a filter value counts as "applied". */
export function isFilterValueEmpty(value: FilterValue | undefined | null): boolean {
  if (value === undefined || value === null) return true
  if (typeof value === "string") return value.trim() === ""
  if (Array.isArray(value)) return value.length === 0
  return !value.from && !value.to
}

/** Drops empty values so `{}` means "no filters". */
export function cleanFilters(filters: FilterValues): FilterValues {
  const out: FilterValues = {}
  for (const [key, value] of Object.entries(filters)) {
    if (!isFilterValueEmpty(value)) out[key] = value
  }
  return out
}

const BASE_STATE: ListingState = { search: "", sort: null, page: 1, perPage: 25, filters: {} }

function sameFilters(a: FilterValues, b: FilterValues) {
  return JSON.stringify(cleanFilters(a)) === JSON.stringify(cleanFilters(b))
}

/**
 * Search, sort, page, rows-per-page, filters, view and selection for an index
 * page, with the rules from REQUIREMENTS §25.6 built in:
 * searching, filtering, sorting and changing rows-per-page go back to page 1;
 * paging, searching, filtering and sorting clear the selection;
 * state can be controlled by the caller.
 */
export function useListingState(options: UseListingStateOptions = {}): ListingController {
  const { value, onValueChange, defaultSelection, defaultColumnVisibility } = options
  const defaults = React.useMemo<ListingState>(
    () => ({ ...BASE_STATE, ...options.defaultState, filters: cleanFilters(options.defaultState?.filters ?? {}) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- defaults are read once
    [],
  )

  const [local, setLocal] = React.useState(defaults)
  const state = value ?? local
  const latest = React.useRef(state)
  React.useLayoutEffect(() => {
    latest.current = state
  })
  const [selection, setSelection] = React.useState<string[]>(defaultSelection ?? [])
  const [columnVisibility, setColumnVisibility] = React.useState<Record<string, boolean>>(defaultColumnVisibility ?? {})

  const update = React.useCallback(
    (next: ListingState) => {
      latest.current = next
      if (value === undefined) setLocal(next)
      onValueChange?.(next)
    },
    [value, onValueChange],
  )
  const change = React.useCallback(
    (fn: (prev: ListingState) => Partial<ListingState> | null, resetPage: boolean) => {
      const current = latest.current
      const patch = fn(current)
      if (!patch) return
      update({ ...current, ...patch, page: resetPage ? 1 : (patch.page ?? current.page) })
      setSelection([])
    },
    [update],
  )

  const setSearch = React.useCallback(
    (value: string) => change((prev) => (prev.search === value ? null : { search: value }), true),
    [change],
  )
  const setSort = React.useCallback((value: ListingSort | null) => change(() => ({ sort: value }), true), [change])
  const toggleSort = React.useCallback(
    (id: string) =>
      change((prev) => ({ sort: prev.sort?.id === id ? { id, desc: !prev.sort.desc } : { id, desc: false } }), true),
    [change],
  )
  const setPage = React.useCallback(
    (value: number) => change(() => ({ page: Math.max(1, Math.floor(value)) }), false),
    [change],
  )
  const setPerPage = React.useCallback((value: number) => change(() => ({ perPage: value }), true), [change])
  const setFilters = React.useCallback(
    (value: FilterValues) =>
      change((prev) => {
        const next = cleanFilters(value)
        return sameFilters(prev.filters, next) ? null : { filters: next }
      }, true),
    [change],
  )
  const setFilter = React.useCallback(
    (key: string, value: FilterValue | undefined) =>
      change((prev) => {
        const next = cleanFilters({ ...prev.filters, [key]: value })
        return sameFilters(prev.filters, next) ? null : { filters: next }
      }, true),
    [change],
  )

  const removeFilter = React.useCallback((key: string) => setFilter(key, undefined), [setFilter])
  const clearFilters = React.useCallback(() => setFilters({}), [setFilters])
  const clearSearch = React.useCallback(() => setSearch(""), [setSearch])
  const setView = React.useCallback((view: string) => update({ ...latest.current, view }), [update])
  const toggleSelected = React.useCallback((id: string, selected?: boolean) => {
    setSelection((prev) => {
      const on = selected ?? !prev.includes(id)
      return on === prev.includes(id) ? prev : on ? [...prev, id] : prev.filter((x) => x !== id)
    })
  }, [])
  const clearSelection = React.useCallback(() => setSelection([]), [])
  const reset = React.useCallback(() => {
    update(defaults)
    setSelection([])
  }, [defaults, update])
  const activeFilterCount = Object.keys(state.filters).length

  return {
    ...state,
    selection,
    columnVisibility,
    activeFilterCount,
    isFiltered: activeFilterCount > 0 || state.search !== "",
    setSearch,
    toggleSort,
    setSort,
    setPage,
    setPerPage,
    setFilters,
    setFilter,
    removeFilter,
    clearFilters,
    clearSearch,
    setView,
    setSelection,
    toggleSelected,
    clearSelection,
    setColumnVisibility,
    reset,
  }
}

export interface ApplyListingOptions<T> {
  /** Values searched by the search box. Defaults to every string/number property. */
  searchFields?: (row: T) => unknown[]
  /** How each filter matches a row. Filters without a function are ignored. */
  filterFns?: Record<string, (row: T, value: FilterValue) => boolean>
  /** Sort value for a column id. Defaults to `row[id]`. */
  sortValue?: (row: T, id: string) => unknown
  /** Locale for comparing text (Thaana aware, R12.8). */
  locale?: string
}

/**
 * Applies search, filters, sort and paging to an in-memory array, for
 * listings without a server. Text compares with `Intl.Collator` (R12.8).
 */
export function applyListingState<T>(rows: readonly T[], state: ListingState, options: ApplyListingOptions<T> = {}) {
  const collator = new Intl.Collator(options.locale, { numeric: true, sensitivity: "base" })
  const query = state.search.trim().toLocaleLowerCase(options.locale)
  const fields =
    options.searchFields ??
    ((row: T) =>
      Object.values(row as Record<string, unknown>).filter((v) => typeof v === "string" || typeof v === "number"))

  let out = rows.filter((row) => {
    if (
      query &&
      !fields(row).some((v) =>
        String(v ?? "")
          .toLocaleLowerCase(options.locale)
          .includes(query),
      )
    )
      return false
    for (const [key, value] of Object.entries(state.filters)) {
      const fn = options.filterFns?.[key]
      if (fn && value !== undefined && !fn(row, value)) return false
    }
    return true
  })

  if (state.sort) {
    const { id, desc } = state.sort
    const get = options.sortValue ?? ((row: T, key: string) => (row as Record<string, unknown>)[key])
    out = [...out].sort((a, b) => {
      const va = get(a, id)
      const vb = get(b, id)
      let cmp: number
      if (va == null || vb == null) cmp = va == null ? (vb == null ? 0 : 1) : -1
      else if (typeof va === "number" && typeof vb === "number") cmp = va - vb
      else if (va instanceof Date && vb instanceof Date) cmp = va.getTime() - vb.getTime()
      else cmp = collator.compare(String(va), String(vb))
      return desc ? -cmp : cmp
    })
  }

  const total = out.length
  // `perPage: Infinity` (e.g. "export every matching row") returns all rows: page 1 would
  // otherwise slice from 0 * Infinity = NaN and return nothing.
  if (!Number.isFinite(state.perPage) || state.perPage <= 0) return { rows: out, total }
  const start = (state.page - 1) * state.perPage
  return { rows: out.slice(start, start + state.perPage), total }
}
