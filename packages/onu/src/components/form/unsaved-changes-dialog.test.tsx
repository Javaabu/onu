import * as React from "react"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import { renderWithOnu, expectNoA11yViolations } from "../../../test/utils"
import { UnsavedChangesDialog } from "./unsaved-changes-dialog"

it("returns focus on Escape and reports each decision once", async () => {
  const choose = vi.fn()
  function Example() {
    const [open, setOpen] = React.useState(false)
    function decide(leave: boolean) {
      choose(leave)
      setOpen(false)
    }
    return (
      <>
        <button onClick={() => setOpen(true)}>Go</button>
        <UnsavedChangesDialog open={open} onStay={() => decide(false)} onLeave={() => decide(true)} />
      </>
    )
  }
  renderWithOnu(<Example />)
  const go = screen.getByText("Go")
  await userEvent.click(go)
  const dialog = await screen.findByRole("alertdialog", { name: "Leave this page?" })
  await expectNoA11yViolations(dialog)
  await userEvent.keyboard("{Escape}")
  await waitFor(() => expect(go).toHaveFocus())
  await userEvent.click(go)
  await userEvent.click(screen.getByText("Stay on page"))
  await userEvent.click(go)
  await userEvent.click(screen.getByText("Leave"))
  expect(choose.mock.calls).toEqual([[false], [false], [true]])
})
