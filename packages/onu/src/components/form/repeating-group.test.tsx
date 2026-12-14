import * as React from "react"
import { act, fireEvent, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { directions, expectNoA11yViolations, renderWithOnu } from "../../../test/utils"
import { TextInput } from "../inputs/text-input"
import { RepeatingGroup, type RepeatingGroupProps } from "./repeating-group"
import { revealField } from "./validation"

interface Row {
  key: number
  name: string
}

function Controlled(props: Partial<RepeatingGroupProps<Row>> & { initial?: string[] }) {
  const { initial = ["Aminath", "Hussain"], ...rest } = props
  const nextKey = React.useRef(initial.length)
  const [rows, setRows] = React.useState(() => initial.map((name, key) => ({ name, key })))
  return (
    <RepeatingGroup<Row>
      label="Family members"
      items={rows}
      getKey={(row) => row.key}
      onAdd={() => setRows([...rows, { key: nextKey.current++, name: "" }])}
      onRemove={(index) => setRows(rows.filter((_, i) => i !== index))}
      onDuplicate={(index) =>
        setRows([
          ...rows.slice(0, index + 1),
          { key: nextKey.current++, name: rows[index]!.name },
          ...rows.slice(index + 1),
        ])
      }
      onMove={(from, to) => {
        const reordered = rows.slice()
        reordered.splice(from, 1)
        reordered.splice(to, 0, rows[from]!)
        setRows(reordered)
      }}
      {...rest}
    >
      {({ item, index }) => (
        <TextInput
          label={`Name ${index + 1}`}
          name={`family[${index}][name]`}
          value={item.name}
          onChange={(e) => setRows(rows.map((row) => (row === item ? { ...row, name: e.target.value } : row)))}
        />
      )}
    </RepeatingGroup>
  )
}

const names = () => screen.getAllByRole("textbox").map((el) => (el as HTMLInputElement).value)
const button = (name: string) => screen.getByRole("button", { name })
const click = (name: string) => userEvent.click(button(name))

describe("RepeatingGroup", () => {
  it("renders the owner's controls, keys and field names", async () => {
    renderWithOnu(<Controlled />)
    expect(screen.getByRole("group", { name: "Family members" })).toBeInTheDocument()
    const field = screen.getByLabelText("Name 1")
    expect(field).toHaveAttribute("name", "family[0][name]")
    expect(screen.getAllByRole("listitem").map((li) => li.getAttribute("aria-label"))).toEqual(["Item 1", "Item 2"])
    await userEvent.type(field, " Ali")
    expect(field).toHaveFocus()
    expect(field).toHaveValue("Aminath Ali")
    await expectNoA11yViolations()
  })

  it("hides omitted actions and leaves row mutations and announcements to a confirmed update", async () => {
    const onDuplicate = vi.fn()
    const rows = Object.freeze([{ id: 1 }])
    renderWithOnu(
      <RepeatingGroup items={rows} onDuplicate={onDuplicate}>
        {({ item }) => <span>{item.id}</span>}
      </RepeatingGroup>,
    )
    expect(screen.getAllByRole("button")).toHaveLength(1)
    await click("Duplicate item 1")
    expect(onDuplicate).toHaveBeenCalledWith(0)
    expect(screen.getAllByRole("listitem")).toHaveLength(1)
    expect(screen.getByRole("status")).toBeEmptyDOMElement()
  })

  it("focuses and announces the inserted row for Add and Duplicate", async () => {
    renderWithOnu(<Controlled />)
    await click("Add item")
    expect(names()).toEqual(["Aminath", "Hussain", ""])
    expect(screen.getByLabelText("Name 3")).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent("Item 3 added")
    await click("Duplicate item 1")
    expect(names()).toEqual(["Aminath", "Aminath", "Hussain", ""])
    expect(screen.getByLabelText("Name 2")).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent("Copy added at position 2")
  })

  it("focuses the next row, then Add after the last removal", async () => {
    renderWithOnu(<Controlled emptyText="No members" />)
    await click("Remove item 1")
    expect(names()).toEqual(["Hussain"])
    expect(screen.getByLabelText("Name 1")).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent("Item 1 removed")
    await click("Remove item 1")
    expect(screen.getByText("No members")).toBeInTheDocument()
    expect(button("Add item")).toHaveFocus()
  })

  it("focuses the group after removing the last row when Add is absent", async () => {
    renderWithOnu(<Controlled initial={["A"]} onAdd={undefined} />)
    await click("Remove item 1")
    expect(screen.getByRole("group")).toHaveFocus()
  })

  it("keeps keyboard focus on the moved row even at the boundaries", async () => {
    renderWithOnu(<Controlled initial={["A", "B", "C"]} collapsible />)
    expect(button("Move item 1 up")).toBeDisabled()
    expect(button("Move item 3 down")).toBeDisabled()
    await click("Move item 3 up")
    expect(names()).toEqual(["A", "C", "B"])
    expect(button("Move item 2 up")).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent("Item moved to position 2")
    await userEvent.keyboard("{Enter}")
    expect(names()).toEqual(["C", "A", "B"])
    expect(button("Move item 1 down")).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    expect(names()).toEqual(["A", "C", "B"])
  })

  it("renders supplied capabilities and limits without calculating them", async () => {
    renderWithOnu(<Controlled canAdd={false} canRemove={false} canDuplicate={false} limitsText="List locked" />)
    expect(screen.getByText("List locked")).toBeInTheDocument()
    expect(button("Remove item 1")).toBeDisabled()
    expect(button("Add item")).toBeDisabled()
    expect(button("Duplicate item 1")).toBeDisabled()
    expect(button("Move item 1 down")).toBeEnabled()
  })

  it("keeps collapsed content mounted across moves and opens it for errors", async () => {
    renderWithOnu(
      <form aria-label="Members">
        <Controlled collapsible />
      </form>,
    )
    const field = screen.getByLabelText("Name 1")
    await click("Item 1")
    expect(field).not.toBeVisible()
    expect(button("Item 1")).toHaveAttribute("aria-expanded", "false")
    await click("Move item 1 down")
    expect(button("Item 2")).toHaveAttribute("aria-expanded", "false")
    const form = screen.getByRole("form") as HTMLFormElement
    expect(new FormData(form).get("family[1][name]")).toBe("Aminath")
    act(() => revealField(field))
    expect(field).toBeVisible()
    await click("Item 2")
    fireEvent.invalid(field)
    expect(field).toBeVisible()
  })

  it("supports custom labels, disabled and class overrides", () => {
    const { container } = renderWithOnu(
      <Controlled
        itemLabel={(i) => (i === 0 ? null : <b>Member {i + 1}</b>)}
        addLabel="Add member"
        disabled
        onMove={undefined}
        classNames={{ row: "row-x", add: "add-x" }}
      />,
    )
    expect(screen.getByText("Member 2")).toBeInTheDocument()
    expect(button("Add member")).toBeDisabled()
    expect(button("Duplicate item 1")).toBeDisabled()
    expect(screen.queryByRole("button", { name: /Move/ })).not.toBeInTheDocument()
    expect(container.querySelectorAll(".row-x")).toHaveLength(2)
    expect(container.querySelector(".add-x")).toBeInTheDocument()
  })

  it.each(directions)("renders in Dhivehi (%s)", async (dir) => {
    renderWithOnu(<Controlled collapsible />, { locale: "dv", dir })
    expect(button("އައިޓަމެއް އިތުރުކުރޭ")).toBeInTheDocument()
    expect(button("އައިޓަމް 1 ނައްތާލާ")).toBeInTheDocument()
    expect(button("އައިޓަމް 1 ގެ ކޮޕީއެއް ހަދާ")).toBeInTheDocument()
    await expectNoA11yViolations()
  })
})
