import * as React from "react"
import { Button, UnsavedChangesDialog } from "@javaabu/onu"
import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Unsaved changes dialog",
  group: "Form scaffolding",
  order: 14,
  description: "Ask before leaving an edited page.",
}

export default function UnsavedChangesDialogDemo() {
  const [open, setOpen] = React.useState(false)
  const [choice, setChoice] = React.useState("")
  function choose(value: string) {
    setChoice(value)
    setOpen(false)
  }
  return (
    <DemoPage>
      <DemoSection title="Confirm navigation">
        <Button onClick={() => setOpen(true)}>Leave page</Button>
        <UnsavedChangesDialog open={open} onStay={() => choose("Stayed")} onLeave={() => choose("Left")} />
        <output>{choice}</output>
      </DemoSection>
    </DemoPage>
  )
}
