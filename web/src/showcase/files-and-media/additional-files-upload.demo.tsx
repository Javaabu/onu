import * as React from "react"
import { AdditionalFilesUpload, type AdditionalFilesValue, type AdditionalFilesUploadProps } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { scene } from "./_mock"

export const meta = { title: "Additional files upload", group: "Files and media", order: 6 }

const existing = [
  { id: 11, name: "Lease agreement (signed).pdf", url: "#", size: 482_000, description: "Signed on 12 March 2026" },
  {
    id: 12,
    name: "Shop front.jpg",
    url: scene("Shop front", 30),
    thumbnailUrl: scene("Shop front", 30, 120, 80),
    size: 1_240_000,
  },
  { id: 13, name: "Trade licence.pdf", url: "#", size: 96_000 },
]

function useExampleAttachments() {
  const [value, setValue] = React.useState<AdditionalFilesValue>({ removed: [], added: [] })
  return {
    value,
    onToggleRemoved(id) {
      setValue(({ added, removed }) => ({
        added,
        removed: removed.includes(id) ? removed.filter((current) => current !== id) : [...removed, id],
      }))
    },
    onAddFiles(files) {
      const picks = files.map((file) => ({ key: crypto.randomUUID(), file, name: file.name, description: "" }))
      setValue((current) => ({ ...current, added: [...current.added, ...picks] }))
    },
    onRemoveAdded(key) {
      setValue((current) => ({ ...current, added: current.added.filter((item) => item.key !== key) }))
    },
    onUpdateAdded(key, patch) {
      setValue((current) => ({
        ...current,
        added: current.added.map((item) => (item.key === key ? { ...item, ...patch } : item)),
      }))
    },
  } satisfies AdditionalFilesUploadProps
}

export default function AdditionalFilesUploadDemo() {
  const attachments = useExampleAttachments()
  const thaanaAttachments = useExampleAttachments()
  const { value } = attachments
  return (
    <DemoPage>
      <DemoSection title="Existing and new attachments" className="max-w-2xl gap-4 grid">
        <AdditionalFilesUpload
          label="Attachments"
          help="Remove (and restore) saved files, or add new ones with a name and description."
          existing={existing}
          {...attachments}
          remaining={6 - existing.length + value.removed.length - value.added.length}
        />
        <pre className="text-xs p-3 overflow-x-auto rounded-lg bg-muted">
          {JSON.stringify(
            {
              removed: value.removed,
              added: value.added.map((a) => ({ file: a.file.name, name: a.name, description: a.description })),
            },
            null,
            2,
          )}
        </pre>
      </DemoSection>
      <DemoSection title="Thaana fields, empty" className="max-w-2xl gap-4 grid">
        <AdditionalFilesUpload {...thaanaAttachments} thaana withDescription aria-label="ފައިލު އިތުރުކުރޭ" />
      </DemoSection>
      <DemoSection title="Disabled" className="max-w-2xl gap-4 grid">
        <AdditionalFilesUpload existing={existing.slice(0, 1)} value={{ removed: [], added: [] }} disabled />
      </DemoSection>
    </DemoPage>
  )
}
