import * as React from "react"
import { fireEvent, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { directions, expectNoA11yViolations, renderWithOnu } from "../../../test/utils"
import { TextInput } from "../inputs/text-input"
import { FieldErrors } from "./field-errors"
import { Fieldset } from "./fieldset"
import { Form, FormScope } from "./form"
import { FormField } from "./form-field"
import { SubmitButton } from "./submit-button"

function Fields() {
  return (
    <>
      <FormField label="Name" name="name">
        <TextInput defaultValue="Aishath" />
      </FormField>
      <FormField label="Email" name="email">
        <TextInput defaultValue="aisha@example.mv" />
      </FormField>
      <SubmitButton>Save</SubmitButton>
    </>
  )
}

describe("Form", () => {
  it("accepts controlled errors and processing (Inertia) and focuses on new errors", async () => {
    const { rerender } = renderWithOnu(
      <form>
        <FormScope processing>
          <Fields />
        </FormScope>
      </form>,
    )
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("aria-busy", "true")
    expect(document.querySelectorAll("form")).toHaveLength(1)
    expect(screen.getByLabelText("Name")).toBeDisabled()
    expect(document.querySelector("[data-slot=form-scope]")).toHaveAttribute("aria-busy", "true")
    rerender(
      <form>
        <FormScope errors={{ email: "Taken" }}>
          <Fields />
        </FormScope>
      </form>,
    )
    await waitFor(() => expect(screen.getByLabelText("Email")).toHaveFocus())
  })

  it("matches dot and bracket paths for fields and standalone messages", () => {
    renderWithOnu(
      <form>
        <FormScope errors={{ "items[0][name]": "Required" }}>
          <FormField name="items.0.name" label="Item">
            <TextInput />
          </FormField>
          <FieldErrors name="items.0.name" />
        </FormScope>
      </form>,
    )
    expect(screen.getByLabelText("Item")).toHaveAccessibleDescription("Required")
    expect(screen.getByRole("alert")).toHaveTextContent("Required")
    expect(screen.getAllByText("Required")).toHaveLength(3)
  })
  it("passes the submit event to the application", () => {
    const submit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault())
    renderWithOnu(<Form aria-label="Profile" onSubmit={submit} />)
    expect(fireEvent.submit(screen.getByRole("form"))).toBe(false)
    expect(submit).toHaveBeenCalledOnce()
  })
  it("submits natively without onSubmit and can hide the summary", () => {
    const native = vi.fn((e: Event) => e.preventDefault())
    renderWithOnu(
      <Form summary={false} errors={{ name: "Bad" }} focusOnError={false} labelLayout="inline">
        <Fields />
      </Form>,
    )
    const form = document.querySelector("form")!
    form.addEventListener("submit", native)
    fireEvent.submit(form)
    expect(native).toHaveBeenCalled()
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    expect(screen.getByLabelText("Name")).not.toHaveFocus()
    expect(document.querySelector("[data-slot=form-field]")).toHaveAttribute("data-label-layout", "inline")
  })

  it("opens a collapsed fieldset to focus an invalid field inside", async () => {
    renderWithOnu(
      <Form errors={{ phone: "Required" }}>
        <Fieldset legend="Contact" collapsible defaultOpen={false}>
          <FormField label="Phone" name="phone">
            <TextInput />
          </FormField>
        </Fieldset>
      </Form>,
    )
    await waitFor(() => expect(screen.getByLabelText("Phone")).toHaveFocus())
    expect(screen.getByRole("button", { name: "Contact" })).toHaveAttribute("aria-expanded", "true")
  })

  it("forwards refs and className", () => {
    const ref = React.createRef<HTMLFormElement>()
    const cb = vi.fn()
    renderWithOnu(
      <>
        <Form ref={ref} className="custom" />
        <Form ref={cb} />
      </>,
    )
    expect(ref.current).toHaveClass("custom")
    expect(cb).toHaveBeenCalledWith(expect.any(HTMLFormElement))
  })

  it.each(directions)("renders the summary in Dhivehi (%s)", async (dir) => {
    renderWithOnu(
      <Form errors={{ name: ["ނަން ލިޔުއްވާ", "ދިގުކުރައްވާ"] }} focusOnError={false}>
        <Fields />
      </Form>,
      { locale: "dv", dir },
    )
    expect(screen.getByRole("alert")).toHaveTextContent("މި ފޯމުގައި 2 މައްސަލަ ވޭ")
    await expectNoA11yViolations()
  })
})
