import { fireEvent, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { directions, expectNoA11yViolations, renderWithOnu } from "../../../test/utils"
import { AdditionalFilesUpload, type AdditionalFilesValue, type ExistingAttachment } from "./additional-files-upload"

// axe and user-event are slow on a busy machine.
vi.setConfig({ testTimeout: 20_000 })

const user = () => userEvent.setup({ applyAccept: false })
const file = (name: string, size = 1024, type = "application/pdf") => new File([new Uint8Array(size)], name, { type })
const picker = (container: HTMLElement) => container.querySelector<HTMLInputElement>("input[type=file]:not([hidden])")!

const existing: ExistingAttachment[] = [
  { id: 1, name: "Lease agreement.pdf", url: "/files/1", size: 240_000, description: "Signed copy" },
  { id: 2, name: "Site photo.jpg", type: "image/jpeg", thumbnailUrl: "/thumbs/2.jpg" },
]

describe("AdditionalFilesUpload", () => {
  const empty: AdditionalFilesValue = { added: [], removed: [] }

  it("reports accepted picks without changing the owner's list or creating submission fields", async () => {
    const onAddFiles = vi.fn()
    const { container } = renderWithOnu(
      <AdditionalFilesUpload
        label="Documents"
        id="docs"
        help="PDF only."
        error="Missing."
        required
        value={empty}
        onAddFiles={onAddFiles}
      />,
    )
    const input = picker(container)
    expect(container.querySelectorAll("#docs")).toHaveLength(1)
    expect(input).toHaveAttribute("id", "docs")
    expect(input).toHaveAccessibleName("Documents")
    expect(input).toHaveAccessibleDescription("0 attachments PDF only. Missing.")
    expect(input).toHaveAttribute("required")
    const lease = file("lease.pdf")
    await user().upload(input, lease)
    expect(onAddFiles).toHaveBeenCalledWith([lease])
    expect(screen.getByText("No attachments yet")).toBeInTheDocument()
    expect(screen.getByRole("status")).toBeEmptyDOMElement()
  })

  it("announces a committed removal and restoration, keeping focus on the same action", async () => {
    const onToggleRemoved = vi.fn()
    const props = { existing, onToggleRemoved }
    const { container, rerender } = renderWithOnu(<AdditionalFilesUpload {...props} value={empty} />)
    expect(screen.getByRole("list", { name: "Attachments" })).toBeInTheDocument()
    expect(screen.getByText("Signed copy")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Open Lease agreement.pdf" })).toHaveAttribute("href", "/files/1")
    await user().click(screen.getByRole("button", { name: "Remove Lease agreement.pdf" }))
    expect(onToggleRemoved).toHaveBeenCalledWith(1)
    expect(screen.queryByText("Will be removed")).not.toBeInTheDocument()
    rerender(<AdditionalFilesUpload {...props} value={{ removed: [1], added: [] }} />)
    expect(screen.getByText("Will be removed")).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("Lease agreement.pdf will be removed when you save")
    const restore = screen.getByRole("button", { name: "Restore Lease agreement.pdf" })
    expect(restore).toHaveFocus()
    expect(container.querySelector("input[type=hidden]")).toBeNull()
    await user().click(restore)
    expect(onToggleRemoved).toHaveBeenCalledTimes(2)
    rerender(<AdditionalFilesUpload {...props} value={empty} />)
    expect(screen.getByRole("status")).toHaveTextContent("Lease agreement.pdf restored")
    await expectNoA11yViolations()
  })

  it("reports edits by stable key and returns focus after a removal", async () => {
    const props = { onAddFiles: vi.fn(), onRemoveAdded: vi.fn(), onUpdateAdded: vi.fn(), thaana: true }
    const { container, rerender } = renderWithOnu(<AdditionalFilesUpload {...props} value={empty} />)
    const item = { key: "lease", file: file("lease.pdf"), name: "Lease", description: "" }
    rerender(<AdditionalFilesUpload {...props} value={{ removed: [], added: [item] }} />)
    expect(screen.getByRole("status")).toHaveTextContent("1 file added")
    const name = screen.getByLabelText("Display name")
    expect(name).toHaveValue("Lease")
    expect(name).toHaveAttribute("lang", "dv")
    expect(name).not.toHaveAttribute("name")
    fireEvent.change(name, { target: { value: "New lease" } })
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Signed" } })
    expect(props.onUpdateAdded).toHaveBeenCalledWith("lease", { name: "New lease" })
    expect(props.onUpdateAdded).toHaveBeenCalledWith("lease", { description: "Signed" })
    await user().click(screen.getByRole("button", { name: "Remove lease.pdf" }))
    expect(props.onRemoveAdded).toHaveBeenCalledWith("lease")
    rerender(<AdditionalFilesUpload {...props} value={empty} />)
    expect(picker(container)).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent("lease.pdf removed")
  })

  it("leaves focus alone when the owner resets the collection", () => {
    const item = { key: "new", file: file("new.pdf"), name: "New", description: "" }
    const onAddFiles = vi.fn()
    const { container, rerender } = renderWithOnu(
      <AdditionalFilesUpload value={{ removed: [], added: [item] }} onAddFiles={onAddFiles} />,
    )
    rerender(<AdditionalFilesUpload value={empty} onAddFiles={onAddFiles} />)
    expect(picker(container)).not.toHaveFocus()
  })

  it("uses the owner's remaining capacity for new files and restorations", async () => {
    const props = { existing, onAddFiles: vi.fn(), onToggleRemoved: vi.fn(), value: { removed: [2], added: [] } }
    const { container, rerender } = renderWithOnu(<AdditionalFilesUpload {...props} remaining={1} />)
    expect(screen.getByText("1 of 2")).toBeInTheDocument()
    const first = file("a.pdf")
    await user().upload(picker(container), [first, file("b.pdf")])
    expect(props.onAddFiles).toHaveBeenCalledWith([first])
    rerender(<AdditionalFilesUpload {...props} remaining={0} />)
    expect(picker(container)).toBeDisabled()
    expect(screen.getByRole("button", { name: "Restore Site photo.jpg" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Remove Lease agreement.pdf" })).toBeEnabled()
  })

  it("moves focus to the picker after removing a file at maxFiles", async () => {
    const props = { onAddFiles: vi.fn(), onRemoveAdded: vi.fn() }
    const item = { key: "a", file: file("a.pdf"), name: "A", description: "" }
    const { container, rerender } = renderWithOnu(
      <AdditionalFilesUpload {...props} remaining={0} value={{ added: [item], removed: [] }} />,
    )
    expect(picker(container)).toBeDisabled()
    await user().click(screen.getByRole("button", { name: "Remove a.pdf" }))
    rerender(<AdditionalFilesUpload {...props} remaining={1} value={empty} />)
    expect(picker(container)).toBeEnabled()
    expect(picker(container)).toHaveFocus()
  })

  it("disables every action when disabled", () => {
    renderWithOnu(<AdditionalFilesUpload existing={existing} value={empty} disabled />)
    expect(screen.getByRole("button", { name: "Remove Lease agreement.pdf" })).toBeDisabled()
  })

  it.each(directions)("renders Dhivehi strings in %s", async (dir) => {
    renderWithOnu(<AdditionalFilesUpload existing={existing} value={empty} />, { locale: "dv", dir })
    expect(screen.getByRole("list", { name: "އެޓޭޗްމަންޓްތައް" })).toBeInTheDocument()
    expect(screen.getByText("ފައިލުތައް އިތުރުކުރޭ")).toBeInTheDocument()
    await expectNoA11yViolations()
  })
})
