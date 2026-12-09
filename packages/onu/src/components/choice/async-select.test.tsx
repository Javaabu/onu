import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import { renderWithOnu } from "../../../test/utils"
import { AsyncSelect } from "./async-select"

it("loads plain options and submits the selected value", async () => {
  const loadOptions = vi.fn(async () => ({ options: [{ value: "1", label: "Island" }], hasMore: false }))
  const { container } = renderWithOnu(
    <form>
      <AsyncSelect aria-label="Place" name="place" loadOptions={loadOptions} />
    </form>,
  )
  await userEvent.click(screen.getByRole("combobox"))
  await userEvent.click(await screen.findByRole("option", { name: "Island" }))
  expect(loadOptions).toHaveBeenCalledWith("", { page: 1, signal: expect.any(AbortSignal) })
  await waitFor(() => expect(new FormData(container.querySelector("form")!).get("place")).toBe("1"))
})

it("aborts stale searches and retries the current query", async () => {
  type Page = { options: { value: string; label: string }[]; hasMore: boolean }
  let resolvePage!: (result: Page) => void
  const pending = new Promise<Page>((resolve) => {
    resolvePage = resolve
  })
  const loadOptions = vi
    .fn()
    .mockReturnValueOnce(pending)
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ options: [{ value: "a", label: "Ari" }], hasMore: false })
  renderWithOnu(<AsyncSelect aria-label="Island" defaultOpen sheet={false} debounce={0} loadOptions={loadOptions} />)
  const input = await screen.findByRole("combobox", { name: /search/i })
  await userEvent.type(input, "a")
  await waitFor(() => expect(loadOptions.mock.calls[0]?.[1].signal.aborted).toBe(true))
  resolvePage({ options: [{ value: "old", label: "Stale" }], hasMore: false })
  await userEvent.click(await screen.findByRole("button", { name: /retry/i }))
  expect(await screen.findByRole("option", { name: "Ari" })).toBeInTheDocument()
  expect(screen.queryByText("Stale")).toBeNull()
})
