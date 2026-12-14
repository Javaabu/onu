import { describe, expect, it, vi } from "vitest"

import {
  fileKey,
  formatFileSize,
  getExtension,
  getFileKind,
  isAbortError,
  matchesAccept,
  splitFileSize,
  syncInputFiles,
  validateFile,
  validateFiles,
} from "./file-utils"

const file = (name: string, size = 10, type = "") => new File([new Uint8Array(size)], name, { type })

describe("file helpers", () => {
  it("reads extensions from names and URLs", () => {
    expect(getExtension("Report.PDF")).toBe("pdf")
    expect(getExtension("https://x.mv/a/b/photo.jpeg?v=2#top")).toBe("jpeg")
    expect(getExtension("README")).toBe("")
    expect(getExtension(".env")).toBe("")
  })

  it.each([
    [{ type: "image/png" }, "image"],
    [{ type: "video/mp4" }, "video"],
    [{ type: "audio/mpeg" }, "audio"],
    [{ type: "application/pdf" }, "pdf"],
    [{ type: "application/zip" }, "archive"],
    [{ type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }, "spreadsheet"],
    [{ type: "application/vnd.ms-powerpoint" }, "presentation"],
    [{ type: "application/msword" }, "document"],
    [{ name: "budget.xlsx" }, "spreadsheet"],
    [{ name: "notes.md" }, "text"],
    [{ type: "text/x-custom", name: "x" }, "text"],
    [{ name: "mystery.bin" }, "other"],
    ["minutes.docx", "document"],
    ["image/webp", "image"],
  ] as const)("detects the kind of %o", (input, kind) => {
    expect(getFileKind(input)).toBe(kind)
  })

  it("formats sizes with binary units and the locale's number format", () => {
    expect(splitFileSize(1536)).toEqual({ value: 1.5, unit: "KB" })
    expect(formatFileSize(0)).toBe("0 B")
    expect(formatFileSize(512)).toBe("512 B")
    expect(formatFileSize(1536)).toBe("1.5 KB")
    expect(formatFileSize(250 * 1024 * 1024)).toBe("250 MB")
    expect(formatFileSize(5 * 1024 ** 5)).toBe("5,120 TB")
    expect(formatFileSize(1536, "de")).toBe("1,5 KB")
    expect(formatFileSize(-5)).toBe("0 B")
    expect(formatFileSize(2048, "en", { KB: "kB" })).toBe("2 kB")
  })

  it("matches accept strings like the browser", () => {
    expect(matchesAccept(file("a.png", 1, "image/png"), "image/*")).toBe(true)
    expect(matchesAccept(file("a.PDF", 1, ""), ".pdf, .docx")).toBe(true)
    expect(matchesAccept(file("a.zip", 1, "application/zip"), "application/zip")).toBe(true)
    expect(matchesAccept(file("a.txt", 1, "text/plain"), "image/*,.pdf")).toBe(false)
    expect(matchesAccept(file("a.txt"), "")).toBe(true)
    expect(matchesAccept(file("a.txt"), " , ")).toBe(true)
  })

  it("validates type, size and count", () => {
    expect(validateFile(file("a.txt", 5, "text/plain"), { accept: "image/*" })).toBe("file-invalid-type")
    expect(validateFile(file("a.png", 50, "image/png"), { maxSize: 10 })).toBe("file-too-large")
    expect(validateFile(file("a.png", 5, "image/png"), { minSize: 10 })).toBe("file-too-small")
    expect(validateFile(file("a.png", 5, "image/png"), {})).toBeNull()
    const files = [file("1.png"), file("2.png"), file("3.png", 999)]
    const { accepted, rejected } = validateFiles(files, { maxFiles: 2, maxSize: 100 }, 1)
    expect(accepted.map((f) => f.name)).toEqual(["1.png"])
    expect(rejected.map((r) => r.code)).toEqual(["too-many-files", "file-too-large"])
  })

  it("keys files and ignores DataTransfer where unsupported", () => {
    const f = file("a.png")
    expect(fileKey(f)).toBe(`a.png:10:${f.lastModified}`)
    expect(() => syncInputFiles(document.createElement("input"), [f])).not.toThrow()
    expect(() => syncInputFiles(null, [f])).not.toThrow()
  })

  it("syncs input files with DataTransfer when available", () => {
    const items: File[] = []
    class FakeDataTransfer {
      items = { add: (f: File) => items.push(f) }
      files = items as unknown as FileList
    }
    vi.stubGlobal("DataTransfer", FakeDataTransfer)
    const input = document.createElement("input")
    input.type = "file"
    const spy = vi.spyOn(input, "files", "set").mockImplementation(() => {
      throw new Error("read-only")
    })
    expect(() => syncInputFiles(input, [file("a.png")])).not.toThrow()
    expect(items).toHaveLength(1)
    spy.mockRestore()
    vi.unstubAllGlobals()
  })

  it("recognises abort errors", () => {
    expect(isAbortError(new DOMException("x", "AbortError"))).toBe(true)
    expect(isAbortError(new Error("x"))).toBe(false)
  })
})
