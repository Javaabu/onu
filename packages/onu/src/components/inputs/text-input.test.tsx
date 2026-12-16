import * as React from "react"
import { fireEvent, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { directions, expectNoA11yViolations, renderWithOnu } from "../../../test/utils"
import { Icon } from "../../icons/icon"
import { FormLayoutProvider } from "../form/form-context"
import { FormField } from "../form/form-field"
import { PasswordInput } from "./password-input"
import { TextInput } from "./text-input"
import { Textarea } from "./textarea"

// userEvent-driven tests can be slow when the whole suite runs in parallel with coverage.
vi.setConfig({ testTimeout: 30_000 })

function typeThaana(el: HTMLElement, data: string) {
  for (const ch of data) {
    el.dispatchEvent(
      new InputEvent("beforeinput", { inputType: "insertText", data: ch, cancelable: true, bubbles: true }),
    )
  }
}

describe("TextInput", () => {
  it("is a plain, accessible text input by default", async () => {
    const onChange = vi.fn()
    renderWithOnu(<TextInput aria-label="Name" onChange={onChange} className="extra" />)
    const input = screen.getByRole("textbox", { name: "Name" })
    await userEvent.type(input, "Ali")
    expect(input).toHaveValue("Ali")
    expect(onChange).toHaveBeenCalledTimes(3)
    expect(input).toHaveClass("extra")
    expect(input).not.toHaveAttribute("dir")
    await expectNoA11yViolations()
  })

  it("renders a complete field with addons, a ref and accessible validation", async () => {
    const ref = React.createRef<HTMLInputElement>()
    renderWithOnu(
      <TextInput
        ref={ref}
        id="email"
        name="email"
        type="email"
        label="Email"
        required
        startAddon="@"
        help="Receipt address."
        error={["Invalid.", "Try again."]}
        classNames={{ field: "field-x", label: "label-x", input: "input-x" }}
      />,
    )
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toBe(ref.current)
    expect(input).toHaveClass("input-x")
    expect(input).toHaveAttribute("id", "email")
    expect(input).toHaveAttribute("name", "email")
    expect(input).toBeRequired()
    expect(input).toHaveAttribute("aria-required", "true")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("Receipt address. Invalid. Try again.")
    expect(input.closest("[data-slot=form-field]")).toHaveClass("field-x")
    expect(screen.getByText("Email")).toHaveClass("label-x")
    await expectNoA11yViolations()
  })

  it("keeps the input, focus and live region when an error appears without a visible label", async () => {
    const field = (error?: string) => <TextInput aria-label="Search" error={error} />
    const { rerender } = renderWithOnu(field())
    const input = screen.getByRole("textbox")
    const region = document.querySelector("[data-slot=field-errors]")
    await userEvent.type(input, "abc")
    rerender(field("Try again."))
    expect(screen.getByText("Try again.").closest("[aria-live]")).toBe(region)
    expect(input).toHaveAccessibleDescription("Try again.")
    rerender(field())
    expect(input).toHaveFocus()
    expect(input).toHaveValue("abc")
    expect(input).not.toHaveAttribute("aria-invalid")
  })

  it("inherits layout and disabled state and supports per-field overrides", () => {
    renderWithOnu(
      <FormLayoutProvider labelLayout="inline" disabled>
        <TextInput label="Name" hideLabel />
        <TextInput label="Alias" labelAside="Optional" labelLayout="stacked" disabled={false} />
      </FormLayoutProvider>,
    )
    const name = screen.getByLabelText("Name")
    expect(name).toBeDisabled()
    expect(name.closest("[data-label-layout]")).toHaveAttribute("data-label-layout", "inline")
    expect(screen.getByText("Name").parentElement).toHaveClass("sr-only")
    expect(screen.getByLabelText("Alias")).toBeEnabled()
    expect(screen.getByText("Optional").closest("[data-label-layout]")).toHaveAttribute("data-label-layout", "stacked")
  })

  it("leaves bare and hidden inputs unwrapped and respects an explicit field", () => {
    const { container } = renderWithOnu(
      <>
        <TextInput name="query" aria-label="Search" required />
        <TextInput type="hidden" name="key" label="Key" />
        <FormField label="Outer" help="Outer help">
          <TextInput label="Inner" help="Inner help" />
        </FormField>
      </>,
    )
    expect(container.querySelectorAll("[data-slot=form-field]")).toHaveLength(1)
    expect(screen.getByLabelText("Outer")).toHaveAccessibleDescription("Outer help")
    expect(screen.queryByText("Inner")).not.toBeInTheDocument()
  })

  it("forwards refs (object and callback)", () => {
    const ref = React.createRef<HTMLInputElement>()
    const cb = vi.fn()
    renderWithOnu(
      <>
        <TextInput aria-label="a" ref={ref} />
        <TextInput aria-label="b" ref={cb} startAddon="@" />
      </>,
    )
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
    expect(cb).toHaveBeenCalledWith(expect.any(HTMLInputElement))
  })

  it("renders start and end addons with slot classes", () => {
    const { container } = renderWithOnu(
      <TextInput
        aria-label="Price"
        startAddon={<Icon name="search" />}
        endAddon="MVR"
        classNames={{ root: "root-x", input: "input-x", startAddon: "start-x", endAddon: "end-x" }}
      />,
    )
    expect(container.querySelector("[data-slot=input-group]")).toHaveClass("root-x")
    expect(screen.getByRole("textbox")).toHaveClass("input-x")
    expect(container.querySelector(".start-x")).toBeInTheDocument()
    expect(screen.getByText("MVR").closest(".end-x")).toBeInTheDocument()
  })

  it.each(["password", "tel", "number", "hidden", "EMAIL"])("ignores Thaana for %s", (type) => {
    const { container } = renderWithOnu(<TextInput type={type} thaana thaanaToggle />)
    expect(container.querySelector("input")).not.toHaveAttribute("data-thaana")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("keeps hidden fields bare even with addons", () => {
    const { container } = renderWithOnu(<TextInput type="hidden" label="Key" startAddon="@" endAddon="MVR" />)
    expect(container.querySelector("input")).toBeInTheDocument()
    expect(container).toHaveTextContent("")
  })

  it("keeps revealed passwords Latin even with shared text props", () => {
    const shared = { thaana: true, thaanaToggle: true }
    renderWithOnu(<PasswordInput {...shared} defaultVisible />)
    expect(screen.getByRole("textbox")).not.toHaveAttribute("data-thaana")
    expect(screen.queryByRole("button", { name: /Thaana and Latin/ })).not.toBeInTheDocument()
  })

  it("locks both the keyboard and toggle for disabled and read-only fields", () => {
    renderWithOnu(
      <>
        <FormField disabled label="Name">
          <TextInput thaana thaanaToggle />
        </FormField>
        <Textarea readOnly label="Bio" thaana thaanaToggle />
      </>,
    )
    for (const input of screen.getAllByRole("textbox")) {
      fireEvent.keyDown(input, { code: "KeyT", altKey: true, shiftKey: true })
      expect(input).toHaveAttribute("dir", "rtl")
      typeThaana(input, "a")
      expect(input).toHaveValue("")
    }
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled()
  })

  it("omits the default shortcut hint when disabled or remapped", () => {
    renderWithOnu(
      <>
        <TextInput thaana={{ toggleShortcut: false }} thaanaToggle />
        <Textarea thaana={{ toggleShortcut: { code: "KeyD" } }} thaanaToggle />
      </>,
    )
    for (const button of screen.getAllByRole("button")) expect(button.title).not.toContain("Alt+Shift+T")
  })

  it("types Thaana with thaana on and sets dir/lang", () => {
    renderWithOnu(<TextInput aria-label="Name" thaana />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("dir", "rtl")
    expect(input).toHaveAttribute("lang", "dv")
    typeThaana(input, "ahmadu")
    expect(input).toHaveValue("ަހމަދު")
  })

  it("keeps typing Thaana when an end addon replaces the input node", () => {
    const { rerender } = renderWithOnu(<TextInput aria-label="Name" thaana />)
    rerender(<TextInput aria-label="Name" thaana endAddon="MVR" />)
    const input = screen.getByRole("textbox")
    typeThaana(input, "ahmadu")
    expect(input).toHaveValue("ަހމަދު")
  })

  it("toggles Thaana with the toggle button and announces it", async () => {
    renderWithOnu(<TextInput aria-label="Name" thaana thaanaToggle />)
    const toggle = screen.getByRole("button", { name: /Thaana and Latin/ })
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByText("Thaana typing on")).toBeInTheDocument()
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    expect(screen.getByText("Latin typing on")).toBeInTheDocument()
    expect(screen.getByRole("textbox")).toHaveAttribute("dir", "auto")
    await expectNoA11yViolations()
  })

  it("is wired to a FormField", () => {
    renderWithOnu(
      <FormField label="Email" name="email" error="Invalid" required>
        <TextInput type="email" startAddon="@" />
      </FormField>,
    )
    const input = screen.getByLabelText(/Email/)
    expect(input).toHaveAttribute("name", "email")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toBeRequired()
  })

  it.each(directions)("works in %s with Dhivehi strings", async (dir) => {
    renderWithOnu(<TextInput thaana thaanaToggle aria-label="ނަން" />, { locale: "dv", dir })
    expect(screen.getByRole("button", { name: "ތާނައާއި ލަތީނުގެ ދެމެދު ބަދަލުކުރޭ" })).toBeInTheDocument()
    await expectNoA11yViolations()
  })
})

describe("TextInput type=email and type=url", () => {
  it("is an LTR email field with the email keyboard and autofill", async () => {
    const onChange = vi.fn()
    renderWithOnu(<TextInput type="email" aria-label="Email" onChange={onChange} className="extra" />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toHaveAttribute("type", "email")
    expect(input).toHaveAttribute("inputmode", "email")
    expect(input).toHaveAttribute("autocomplete", "email")
    expect(input).toHaveAttribute("autocapitalize", "none")
    expect(input).toHaveAttribute("autocorrect", "off")
    expect(input).toHaveAttribute("spellcheck", "false")
    expect(input).toHaveAttribute("dir", "ltr")
    expect(input).toHaveClass("extra")
    await userEvent.type(input, "ali@example.mv")
    expect(input).toHaveValue("ali@example.mv")
    expect(onChange).toHaveBeenCalled()
    await expectNoA11yViolations()
  })

  it("stays LTR even when dir is passed, and ignores thaana", () => {
    renderWithOnu(<TextInput type="email" aria-label="Email" dir="rtl" thaana thaanaToggle />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("dir", "ltr")
    expect(input).not.toHaveAttribute("lang")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    typeThaana(input, "a")
    expect(input).toHaveValue("")
  })

  it("keeps attributes the caller sets", () => {
    renderWithOnu(<TextInput type="email" aria-label="Email" autoComplete="username" inputMode="text" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("autocomplete", "username")
    expect(input).toHaveAttribute("inputmode", "text")
  })

  it.each(directions)("is wired to a FormField in %s", async (dir) => {
    renderWithOnu(
      <FormField label="އީމެއިލް" name="email" error="Invalid" required>
        <TextInput type="email" autoComplete="username" />
      </FormField>,
      { dir, locale: "dv" },
    )
    const input = screen.getByLabelText(/އީމެއިލް/)
    expect(input).toHaveAttribute("name", "email")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAttribute("autocomplete", "username")
    expect(input).toHaveAttribute("dir", "ltr")
    await expectNoA11yViolations()
  })

  it("preserves URLs for the consuming form to normalise and validate", () => {
    renderWithOnu(<TextInput type="url" aria-label="Website" />)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Website" })
    fireEvent.change(input, { target: { value: "//cdn.example.mv/a" } })
    fireEvent.blur(input)
    expect(input.value).toBe("//cdn.example.mv/a")
    fireEvent.change(input, { target: { value: "javascript:alert(1)" } })
    fireEvent.blur(input)
    expect(input.value).toBe("javascript:alert(1)")
  })

  it("passes blur through without changing the URL (uncontrolled)", async () => {
    const onBlur = vi.fn()
    renderWithOnu(<TextInput type="url" aria-label="Website" onBlur={onBlur} startAddon={<Icon name="link" />} />)
    const input = screen.getByRole("textbox", { name: "Website" })
    expect(input).toHaveAttribute("type", "url")
    expect(input).toHaveAttribute("inputmode", "url")
    expect(input).toHaveAttribute("autocomplete", "url")
    expect(input).toHaveAttribute("dir", "ltr")
    await userEvent.type(input, "gov.mv")
    await userEvent.tab()
    expect(input).toHaveValue("gov.mv")
    expect(onBlur).toHaveBeenCalled()
    await expectNoA11yViolations()
  })

  it("updates a controlled URL through onChange", async () => {
    function Controlled() {
      const [v, setV] = React.useState("")
      return (
        <>
          <TextInput type="url" aria-label="Website" value={v} onChange={(e) => setV(e.target.value)} />
          <output>{v}</output>
        </>
      )
    }
    renderWithOnu(<Controlled />)
    await userEvent.type(screen.getByRole("textbox"), "javaabu.com")
    await userEvent.tab()
    expect(screen.getByText("javaabu.com")).toBeInTheDocument()
  })

  it("keeps the URL as typed, and other types never change", async () => {
    renderWithOnu(
      <>
        <TextInput type="url" aria-label="Path" />
        <TextInput aria-label="Name" />
      </>,
    )
    await userEvent.type(screen.getByRole("textbox", { name: "Path" }), "/about")
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "gov.mv")
    await userEvent.tab()
    expect(screen.getByRole("textbox", { name: "Path" })).toHaveValue("/about")
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("gov.mv")
    expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAttribute("dir")
  })

  it.each(directions)("keeps a URL LTR in %s", (dir) => {
    renderWithOnu(<TextInput type="url" aria-label="ވެބްސައިޓް" />, { dir, locale: "dv" })
    expect(screen.getByRole("textbox")).toHaveAttribute("dir", "ltr")
  })
})

describe("Textarea", () => {
  it("auto-resizes by default and can be fixed", () => {
    renderWithOnu(
      <>
        <Textarea aria-label="a" />
        <Textarea aria-label="b" autoResize={false} />
      </>,
    )
    expect(screen.getByLabelText("b")).toHaveClass("[field-sizing:fixed]")
  })

  it("keeps bare styles with an inactive toggle and shows a zero length limit", () => {
    renderWithOnu(
      <>
        <Textarea aria-label="Notes" className="extra" thaanaToggle />
        <Textarea aria-label="Empty" maxLength={0} showCount />
      </>,
    )
    expect(screen.getByLabelText("Notes")).toHaveClass("extra")
    expect(screen.getByText("0 / 0")).toBeInTheDocument()
  })

  it("counts characters, with and without a limit", async () => {
    const onChange = vi.fn()
    renderWithOnu(
      <>
        <Textarea aria-label="a" showCount maxLength={10} onChange={onChange} />
        <Textarea aria-label="b" showCount defaultValue="abc" />
      </>,
    )
    await userEvent.type(screen.getByLabelText("a"), "hey")
    expect(screen.getByText("3 / 10")).toBeInTheDocument()
    expect(onChange).toHaveBeenCalled()
    expect(screen.getByText("3")).toBeInTheDocument()
  })

  it("keeps the counter in LTR order on an RTL page", () => {
    renderWithOnu(<Textarea aria-label="a" showCount maxLength={280} defaultValue="abc" />, {
      locale: "dv",
      dir: "rtl",
    })
    expect(screen.getByText("3 / 280")).toHaveAttribute("dir", "ltr")
  })

  it("tracks a controlled value", () => {
    const { rerender } = renderWithOnu(<Textarea aria-label="a" showCount value="ab" onChange={() => {}} />)
    expect(screen.getByText("2")).toBeInTheDocument()
    rerender(<Textarea aria-label="a" showCount value="abcd" onChange={() => {}} />)
    expect(screen.getByText("4")).toBeInTheDocument()
  })

  it("types Thaana and shows a toggle", () => {
    renderWithOnu(<Textarea thaana thaanaToggle aria-label="Notes" />)
    const ta = screen.getByLabelText("Notes")
    typeThaana(ta, "salAm")
    expect(ta).toHaveValue("ސަލާމ")
    fireEvent.click(screen.getByRole("button", { name: /Thaana and Latin/ }))
    expect(ta).toHaveAttribute("dir", "auto")
  })

  it("passes axe", async () => {
    renderWithOnu(
      <FormField label="Notes" help="Optional">
        <Textarea showCount />
      </FormField>,
    )
    await expectNoA11yViolations()
  })
})
