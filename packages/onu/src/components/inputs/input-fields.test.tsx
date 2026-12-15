import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { renderWithOnu } from "../../../test/utils"
import { FormLayoutProvider } from "../form/form-context"
import { Autocomplete } from "./autocomplete"
import { ColorPicker } from "./color-picker"
import { IconPicker } from "./icon-picker"
import { NumberInput } from "./number-input"
import { OtpInput } from "./otp-input"
import { PasswordInput } from "./password-input"
import { PhoneInput } from "./phone-input"
import { SensitiveInput } from "./sensitive-input"
import { SlugInput } from "./slug-input"
import { TagsInput } from "./tags-input"
import { Textarea } from "./textarea"

describe("Input fields", () => {
  const field = {
    label: "Details",
    help: "Check the format.",
    error: "Invalid value.",
    required: true,
    fieldClassNames: { control: "field-control" },
  }

  it.each([
    ["Autocomplete", <Autocomplete {...field} suggestions={[]} />],
    ["ColorPicker", <ColorPicker {...field} />],
    ["IconPicker", <IconPicker {...field} />],
    ["NumberInput", <NumberInput {...field} stepper />],
    ["OtpInput", <OtpInput {...field} />],
    ["PasswordInput", <PasswordInput {...field} strength />],
    ["PhoneInput", <PhoneInput {...field} />],
    ["SensitiveInput", <SensitiveInput {...field} value="token" />],
    ["SlugInput", <SlugInput {...field} source="Title" />],
    ["TagsInput", <TagsInput {...field} />],
    ["Textarea", <Textarea {...field} showCount />],
  ] as const)("wires a single accessible field around %s", (_, element) => {
    const { container } = renderWithOnu(<FormLayoutProvider labelLayout="inline">{element}</FormLayoutProvider>)
    expect(container.querySelectorAll("[data-slot=form-field]")).toHaveLength(1)
    const input = screen.getByLabelText(/Details/)
    expect(input.closest("[data-slot=form-field]")).toHaveAttribute("data-label-layout", "inline")
    expect(input.closest(".field-control")).toBeInTheDocument()
    expect(input).toHaveAccessibleDescription("Check the format. Invalid value.")
    if (input instanceof HTMLButtonElement) {
      expect(input).not.toHaveAttribute("required")
      expect(input).not.toHaveAttribute("aria-required")
    } else {
      expect(input).toHaveAttribute("aria-required", "true")
    }
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).not.toHaveAttribute("help")
    expect(input).not.toHaveAttribute("error")
  })

  it("disables secondary controls and hidden values with the field", () => {
    const { container } = renderWithOnu(
      <form>
        <FormLayoutProvider disabled>
          <NumberInput label="Tickets" name="tickets" stepper />
          <PasswordInput label="Password" name="password" />
          <SlugInput label="Slug" name="slug" source="Title" />
          <SensitiveInput label="Token" value="secret" />
          <TagsInput label="Tags" name="tags" defaultValue={["one"]} />
          <IconPicker label="Icon" name="icon" />
          <ColorPicker label="Colour" name="colour" />
        </FormLayoutProvider>
      </form>,
    )
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled()
    expect([...new FormData(container.querySelector("form")!).keys()]).toEqual([])
  })
})
