import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { directions, expectNoA11yViolations, renderWithOnu } from "../../../test/utils"
import { TextInput } from "../inputs/text-input"
import { FormField } from "./form-field"
import { errorEntries, findField, focusField, focusFirstInvalid } from "./validation"
import { AjaxValidationErrors, ValidationSummary } from "./validation-summary"

const errors = { email: ["The email has already been taken."], "items.0.name": ["The item name is required."] }

describe("ValidationSummary", () => {
  it("lists every error in the provided map with links that focus the field", async () => {
    renderWithOnu(
      <form>
        <ValidationSummary errors={errors} />
        <FormField label="Email" name="email">
          <TextInput />
        </FormField>
        <FormField label="Item name" name="items[0][name]">
          <TextInput />
        </FormField>
      </form>,
    )
    const summary = screen.getByRole("alert")
    expect(summary).toHaveAccessibleName("There are 2 problems with this form")
    const links = screen.getAllByRole("link")
    expect(links.map((l) => l.textContent)).toEqual(["The email has already been taken.", "The item name is required."])
    await userEvent.click(links[1]!)
    expect(screen.getByLabelText("Item name")).toHaveFocus()
    await userEvent.click(links[0]!)
    expect(screen.getByLabelText("Email")).toHaveFocus()
    await expectNoA11yViolations()
  })

  it("treats errors and message as ordinary field names", () => {
    renderWithOnu(<ValidationSummary errors={{ errors: "Choose a value", message: "Enter a message" }} />)
    expect(screen.getByRole("link", { name: "Choose a value" })).toHaveAttribute("data-field", "errors")
    expect(screen.getByRole("link", { name: "Enter a message" })).toHaveAttribute("data-field", "message")
  })

  it("renders nothing without errors", () => {
    const { container } = renderWithOnu(<ValidationSummary errors={{}} />)
    expect(container).toBeEmptyDOMElement()
  })

  it("shows a general message, custom title, labels and focuses itself when asked", async () => {
    const { rerender } = renderWithOnu(<ValidationSummary message="Server unavailable" focusOnShow />)
    const alert = screen.getByRole("alert")
    expect(alert).toHaveTextContent("Server unavailable")
    await waitFor(() => expect(alert).toHaveFocus())
    rerender(
      <ValidationSummary
        title="Check these"
        errors={{ email: "Bad" }}
        labels={{ email: "Email" }}
        message="Custom hint"
        classNames={{ link: "lnk" }}
      />,
    )
    expect(screen.getByRole("alert")).toHaveAccessibleName("Check these")
    expect(screen.getByRole("link")).toHaveTextContent("Email: Bad")
    expect(screen.getByRole("link")).toHaveClass("lnk")
    expect(screen.getByText("Custom hint")).toBeInTheDocument()
  })

  it("follows the href when the field can't be found, and searches a given root", async () => {
    const root = { current: document.createElement("div") }
    renderWithOnu(<AjaxValidationErrors errors={{ missing: "Gone" }} root={root} />)
    await userEvent.click(screen.getByRole("link"))
    expect(window.location.hash).toBe("#missing")
  })

  it.each(directions)("translates to Dhivehi (%s)", async (dir) => {
    renderWithOnu(<ValidationSummary errors={{ name: "ނަން ލިޔުއްވާ" }} />, { locale: "dv", dir })
    expect(screen.getByRole("alert")).toHaveTextContent("މި ފޯމުގައި 1 މައްސަލައެއް ވޭ")
    await expectNoA11yViolations()
  })
})

describe("validation helpers", () => {
  it("drops empty entries", () => {
    expect(errorEntries({ a: [], b: "x", c: undefined })).toEqual([["b", ["x"]]])
    expect(errorEntries(null)).toEqual([])
  })

  it("finds, reveals and focuses fields", () => {
    document.body.innerHTML = `
      <input type="hidden" name="token" />
      <input name="items[0][name]" />
      <div id="custom" tabindex="-1"></div>
      <span><button type="button">box</button><input aria-hidden="true" name="agree" tabindex="-1" /></span>
      <input name="ok" /><input name="bad" aria-invalid="true" />`
    expect(findField(document, "items.0.name")).toHaveAttribute("name", "items[0][name]")
    expect(findField(document, "custom")).toHaveAttribute("id", "custom")
    expect(findField(document, "token")).toBeNull()
    expect(findField(null, "x")).toBeNull()
    expect(focusField(findField(document, "agree"))).toBe(true)
    expect(document.activeElement).toHaveTextContent("box")
    expect(focusField(null)).toBe(false)
    expect(focusFirstInvalid(document.body, {})).toBe(true)
    expect(document.activeElement).toHaveAttribute("name", "bad")
    expect(focusFirstInvalid(document.body, { ok: "x" })).toBe(true)
    expect(document.activeElement).toHaveAttribute("name", "ok")
    expect(focusFirstInvalid(null)).toBe(false)
    document.body.innerHTML = ""
  })

  it("waits for hidden containers to open before focusing", async () => {
    document.body.innerHTML = `<div hidden id="box"><input name="late" /></div>`
    const input = document.querySelector("input")!
    expect(focusField(input)).toBe(true)
    document.getElementById("box")!.hidden = false
    await waitFor(() => expect(input).toHaveFocus())
    document.body.innerHTML = ""
  })
})

describe("ValidationSummary ref", () => {
  it("attaches a forwarded ref once and calls its React 19 cleanup", () => {
    const cleanup = vi.fn()
    const ref = vi.fn(() => cleanup)
    const { rerender, unmount } = renderWithOnu(<ValidationSummary errors={errors} ref={ref} />)
    rerender(<ValidationSummary errors={errors} ref={ref} className="x" />)
    expect(ref).toHaveBeenCalledTimes(1)
    expect(ref).toHaveBeenCalledWith(screen.getByRole("alert"))
    unmount()
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(ref).toHaveBeenCalledTimes(1)
  })
})
