import type * as React from "react"
import { screen } from "@testing-library/react"
import { expect, it } from "vitest"

import { renderWithOnu } from "../../../test/utils"
import { LinkButton } from "./link-button"

function RouterLink({ children, ...props }: React.ComponentProps<"a">) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  )
}

const provider = { linkComponent: RouterLink }

it.each([{ download: true }, { download: "" }, { download: "report.csv" }, { target: "_blank" }])(
  "leaves %o to the browser",
  (props) => {
    renderWithOnu(
      <LinkButton href="/report" {...props}>
        Report
      </LinkButton>,
      { provider },
    )
    const link = screen.getByRole("link", { name: "Report" })
    expect(link).not.toHaveAttribute("data-router")
    expect(link).toHaveAttribute("href", "/report")
    if ("target" in props) expect(link).toHaveAttribute("target", "_blank")
    else expect(link).toHaveAttribute("download", props.download === true ? "" : props.download)
  },
)

it("respects download={false} and explicit custom children", () => {
  renderWithOnu(
    <>
      <LinkButton href="/report" download={false}>
        View
      </LinkButton>
      <LinkButton href="/report" download asChild>
        <RouterLink>Download</RouterLink>
      </LinkButton>
    </>,
    { provider },
  )
  expect(screen.getByRole("link", { name: "View" })).toHaveAttribute("data-router")
  const custom = screen.getByRole("link", { name: "Download" })
  expect(custom).toHaveAttribute("data-router")
  expect(custom).toHaveAttribute("download")
})
