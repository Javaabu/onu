import * as React from "react"
import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  applyListingState,
  cleanFilters,
  isFilterValueEmpty,
  useListingState,
  type ListingState,
} from "./use-listing-state"

// Interaction-heavy tests: allow for slow CI machines and coverage instrumentation.
vi.setConfig({ testTimeout: 30_000 })

function setUrl(path: string) {
  window.history.replaceState(null, "", path)
}

beforeEach(() => setUrl("/users"))
afterEach(() => setUrl("/"))

describe("useListingState", () => {
  it("starts with defaults and page 1", () => {
    const { result } = renderHook(() => useListingState())
    expect(result.current).toMatchObject({ search: "", sort: null, page: 1, perPage: 25, filters: {}, selection: [] })
    expect(result.current.isFiltered).toBe(false)
    expect(result.current.activeFilterCount).toBe(0)
  })

  it("sorts ascending first, flips on the same column, and starts ascending on another column", () => {
    const { result } = renderHook(() => useListingState())
    act(() => result.current.toggleSort("name"))
    expect(result.current.sort).toEqual({ id: "name", desc: false })
    act(() => result.current.toggleSort("name"))
    expect(result.current.sort).toEqual({ id: "name", desc: true })
    act(() => result.current.toggleSort("name"))
    expect(result.current.sort).toEqual({ id: "name", desc: false })
    act(() => result.current.toggleSort("name"))
    act(() => result.current.toggleSort("email"))
    expect(result.current.sort).toEqual({ id: "email", desc: false })
    act(() => result.current.setSort(null))
    expect(result.current.sort).toBeNull()
  })

  it("goes back to page 1 when rows-per-page, search, filters or sort change", () => {
    const { result } = renderHook(() => useListingState())
    const toPage3 = () => act(() => result.current.setPage(3))

    toPage3()
    expect(result.current.page).toBe(3)
    act(() => result.current.setPerPage(50))
    expect(result.current).toMatchObject({ page: 1, perPage: 50 })

    toPage3()
    act(() => result.current.setSearch("jane"))
    expect(result.current).toMatchObject({ page: 1, search: "jane", isFiltered: true })

    toPage3()
    act(() => result.current.setFilters({ status: ["active"] }))
    expect(result.current).toMatchObject({ page: 1, activeFilterCount: 1 })

    toPage3()
    act(() => result.current.toggleSort("name"))
    expect(result.current.page).toBe(1)
  })

  it("clears the selection when paging, searching, filtering or sorting", () => {
    const { result } = renderHook(() => useListingState())
    const select = () => act(() => result.current.setSelection(["1", "2"]))

    select()
    act(() => result.current.setPage(2))
    expect(result.current.selection).toEqual([])

    select()
    act(() => result.current.setSearch("ali"))
    expect(result.current.selection).toEqual([])

    select()
    act(() => result.current.setFilter("status", "active"))
    expect(result.current.selection).toEqual([])

    select()
    act(() => result.current.toggleSort("name"))
    expect(result.current.selection).toEqual([])

    select()
    act(() => result.current.setPerPage(10))
    expect(result.current.selection).toEqual([])
  })

  it("keeps the selection when nothing actually changes", () => {
    const { result } = renderHook(() => useListingState({ defaultState: { search: "x" } }))
    act(() => result.current.setSelection(["1"]))
    act(() => result.current.setSearch("x"))
    act(() => result.current.setFilters({}))
    act(() => result.current.setFilter("status", undefined))
    expect(result.current.selection).toEqual(["1"])
  })

  it("toggles, adds and removes selected ids", () => {
    const { result } = renderHook(() => useListingState({ defaultSelection: ["a"] }))
    act(() => result.current.toggleSelected("b"))
    expect(result.current.selection).toEqual(["a", "b"])
    act(() => result.current.toggleSelected("b", true))
    expect(result.current.selection).toEqual(["a", "b"])
    act(() => result.current.toggleSelected("a"))
    expect(result.current.selection).toEqual(["b"])
    act(() => result.current.clearSelection())
    expect(result.current.selection).toEqual([])
  })

  it("removes and clears filters and search", () => {
    const { result } = renderHook(() =>
      useListingState({ defaultState: { filters: { status: "active", role: ["admin"] } } }),
    )
    expect(result.current.activeFilterCount).toBe(2)
    act(() => result.current.removeFilter("status"))
    expect(result.current.filters).toEqual({ role: ["admin"] })
    act(() => result.current.clearFilters())
    expect(result.current.filters).toEqual({})
    act(() => result.current.setSearch("abc"))
    act(() => result.current.clearSearch())
    expect(result.current.search).toBe("")
  })

  it("sets view and column visibility, and resets", () => {
    const { result } = renderHook(() =>
      useListingState({ defaultColumnVisibility: { email: false }, defaultState: { view: "table" } }),
    )
    expect(result.current.columnVisibility).toEqual({ email: false })
    act(() => result.current.setColumnVisibility({ email: true }))
    act(() => result.current.setView("grid"))
    act(() => result.current.setPage(4))
    expect(result.current.view).toBe("grid")
    act(() => result.current.reset())
    expect(result.current).toMatchObject({ view: "table", page: 1 })
  })

  it("calls onValueChange after changes but not on mount", () => {
    const onValueChange = vi.fn()
    const { result } = renderHook(() => useListingState({ onValueChange }))
    expect(onValueChange).not.toHaveBeenCalled()
    act(() => result.current.setPage(2))
    expect(onValueChange).toHaveBeenCalledWith(expect.objectContaining({ page: 2 }))
  })

  it("reports only user changes under StrictMode, even when the parent re-renders", () => {
    const onValueChange = vi.fn()
    const { result, rerender } = renderHook(() => useListingState({ onValueChange }), { wrapper: React.StrictMode })
    rerender()
    expect(onValueChange).not.toHaveBeenCalled()
    act(() => result.current.setSearch("މާލެ"))
    rerender()
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it("knows empty filter values", () => {
    expect(isFilterValueEmpty(undefined)).toBe(true)
    expect(isFilterValueEmpty(" ")).toBe(true)
    expect(isFilterValueEmpty([])).toBe(true)
    expect(isFilterValueEmpty({ field: "x" })).toBe(true)
    expect(isFilterValueEmpty({ to: "2026-01-01" })).toBe(false)
    expect(cleanFilters({ a: "", b: "1" })).toEqual({ b: "1" })
  })
})

describe("applyListingState", () => {
  const rows = [
    { id: "1", name: "Mariyam", island: "Malé", balance: 30, joined: new Date(2024, 1, 1) },
    { id: "2", name: "Ahmed", island: "Hulhumalé", balance: 10, joined: new Date(2023, 1, 1) },
    { id: "3", name: "ޢާއިޝާ", island: "Addu", balance: null, joined: new Date(2025, 1, 1) },
  ]
  const base: ListingState = { search: "", sort: null, page: 1, perPage: 2, filters: {} }

  it("returns every row when perPage is Infinity", () => {
    const all = applyListingState(rows, { ...base, page: 1, perPage: Infinity })
    expect(all.rows).toHaveLength(rows.length)
    expect(all.total).toBe(rows.length)
  })

  it("searches every text field, case-insensitively", () => {
    expect(applyListingState(rows, { ...base, search: "HULHU" }).rows.map((r) => r.id)).toEqual(["2"])
    expect(applyListingState(rows, { ...base, search: "ޢާއި" }).total).toBe(1)
    expect(applyListingState(rows, { ...base, search: "x" }, { searchFields: (r) => [r.id] }).total).toBe(0)
  })

  it("filters with filter functions", () => {
    const result = applyListingState(
      rows,
      { ...base, filters: { island: ["Malé", "Addu"], unknown: "x" } },
      { filterFns: { island: (row, value) => (value as string[]).includes(row.island) } },
    )
    expect(result.total).toBe(2)
  })

  it("sorts text with a collator, numbers, dates and nulls last", () => {
    const byName = applyListingState(
      rows,
      { ...base, perPage: 10, sort: { id: "name", desc: false } },
      { locale: "en" },
    )
    expect(byName.rows.map((r) => r.id)).toEqual(["2", "1", "3"])
    const byBalance = applyListingState(rows, { ...base, perPage: 10, sort: { id: "balance", desc: true } })
    expect(byBalance.rows.map((r) => r.id)).toEqual(["3", "1", "2"])
    const byDate = applyListingState(rows, { ...base, perPage: 10, sort: { id: "joined", desc: false } })
    expect(byDate.rows.map((r) => r.id)).toEqual(["2", "1", "3"])
    const custom = applyListingState(
      rows,
      { ...base, perPage: 10, sort: { id: "x", desc: false } },
      { sortValue: (r) => r.id },
    )
    expect(custom.rows.map((r) => r.id)).toEqual(["1", "2", "3"])
    const withNulls = applyListingState([{ v: null }, { v: 1 }, { v: null }], {
      ...base,
      perPage: 10,
      sort: { id: "v", desc: false },
    })
    expect(withNulls.rows.map((r) => r.v)).toEqual([1, null, null])
  })

  it("pages", () => {
    const result = applyListingState(rows, { ...base, page: 2 })
    expect(result).toEqual({ rows: [rows[2]], total: 3 })
  })
})

it("proposes batched changes against the latest state while the caller controls the rendered value", () => {
  const value: ListingState = { search: "", page: 3, perPage: 10, filters: {}, sort: null }
  const onValueChange = vi.fn()
  const { result, rerender } = renderHook(({ value }) => useListingState({ value, onValueChange }), {
    initialProps: { value },
  })
  act(() => {
    result.current.setSearch("island")
    result.current.setFilter("status", "open")
  })
  const proposed = { ...value, search: "island", page: 1, filters: { status: "open" } }
  expect(onValueChange).toHaveBeenLastCalledWith(proposed)
  expect(result.current.search).toBe("")
  rerender({ value: proposed })
  expect(result.current.search).toBe("island")
})
