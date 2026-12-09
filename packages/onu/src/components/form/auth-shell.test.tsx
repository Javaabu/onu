import { screen, within } from "@testing-library/react"
import { expect, it } from "vitest"
import { expectNoA11yViolations, renderWithOnu } from "../../../test/utils"
import { AuthShell } from "./auth-shell"

it("names the region and displays the supplied content and footer", async () => {
  renderWithOnu(
    <AuthShell title="Account" description="Welcome" headingLevel={1} footer={<a href="/">Home</a>}>
      <button>Continue</button>
    </AuthShell>,
  )
  const card = within(screen.getByRole("region", { name: "Account" }))
  expect(card.getByRole("heading", { level: 1 })).toHaveTextContent("Account")
  expect(card.getByRole("link")).toHaveTextContent("Home")
  expect(card.getByRole("button")).toHaveTextContent("Continue")
  await expectNoA11yViolations()
})
