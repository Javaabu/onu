import { screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { expectNoA11yViolations, renderWithOnu } from "../../../test/utils"
import { AsyncSelect } from "./async-select"
import { Checkbox } from "./checkbox"
import { DualListbox } from "./dual-listbox"
import { RadioGroup } from "./radio-group"
import { RangeSlider } from "./range-slider"
import { Rating } from "./rating"
import { SearchableSelect } from "./searchable-select"
import { SegmentedControl } from "./segmented-control"
import { Select } from "./select"
import { Switch } from "./switch"

const field = { label: "Delivery", help: "Choose a method.", error: "Missing.", required: true, name: "delivery" }
const options = ["Post", "Courier"]

describe("choice fields", () => {
  it.each([
    ["Select", "combobox", <Select {...field} options={options} />],
    ["SearchableSelect", "combobox", <SearchableSelect {...field} multiple options={options} />],
    ["AsyncSelect", "combobox", <AsyncSelect {...field} loadOptions={async () => ({ options: [], hasMore: false })} />],
    ["RadioGroup", "radiogroup", <RadioGroup {...field} options={options} />],
    ["SegmentedControl", "radiogroup", <SegmentedControl {...field} options={options} />],
    ["RangeSlider", "slider", <RangeSlider {...field} defaultValue={1} />],
    ["Rating", "slider", <Rating {...field} />],
  ] as const)("connects the label, help and validation for %s", (_name, role, input) => {
    const { container } = renderWithOnu(input)
    const control = screen.getByRole(role, { name: "Delivery" })
    expect(control).toHaveAccessibleDescription("Choose a method. Missing.")
    expect(control).toHaveAttribute("aria-invalid", "true")
    expect(container.querySelectorAll("[data-slot=form-field]")).toHaveLength(1)
    expect(screen.getByText("*")).toBeInTheDocument()
  })

  it("names both lists and marks the selected list as required", async () => {
    renderWithOnu(<DualListbox {...field} options={options} />)
    expect(screen.getByRole("group", { name: "Delivery" })).toBeInTheDocument()
    expect(screen.getByRole("listbox", { name: "Selected" })).toHaveAttribute("aria-required", "true")
    for (const list of screen.getAllByRole("listbox")) expect(list).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByRole("listbox", { name: "Available" })).toHaveAccessibleDescription("Choose a method. Missing.")
    expect(screen.getByRole("listbox", { name: "Selected" })).toHaveAccessibleDescription(
      "Choose a method. Missing. No items",
    )
    await waitFor(() => expect(document.querySelector("[data-icon-pending]")).toBeNull())
    await expectNoA11yViolations()
  })

  it("marks required captions only when the field has no separate heading", () => {
    renderWithOnu(
      <>
        <Checkbox label="Accept" required />
        <Switch label="Enable" required help="Required for this account." />
        <Checkbox fieldLabel="Consent" label="Agree" required />
      </>,
    )
    expect(screen.getAllByText("*")).toHaveLength(3)
    expect(screen.getByText("Agree")).not.toHaveTextContent("*")
  })

  it("keeps checkbox and switch captions beside their controls", async () => {
    renderWithOnu(
      <>
        <Checkbox fieldLabel="Consent" label="I agree" help="Read the terms." error="Consent required." required />
        <Switch label="Email" description="Daily digest." error="Unavailable." />
      </>,
    )
    const checkbox = screen.getByRole("checkbox", { name: "Consent I agree" })
    expect(checkbox).toHaveAccessibleDescription("Read the terms. Consent required.")
    expect(screen.getByRole("switch", { name: "Email" })).toHaveAccessibleDescription("Unavailable. Daily digest.")
    await expectNoA11yViolations()
  })
})
