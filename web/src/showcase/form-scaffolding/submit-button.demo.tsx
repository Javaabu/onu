import * as React from "react"
import { SubmitButton } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Submit button",
  group: "Form scaffolding",
  order: 16,
  description: "Native form submission with a translated label and progress feedback.",
}

export default function SubmitButtonDemo() {
  const [processing, setProcessing] = React.useState(false)
  return (
    <DemoPage>
      <DemoSection title="Default label">
        <SubmitButton />
      </DemoSection>
      <DemoSection title="Processing" description="The form tracks the request and guards against repeat submissions.">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (processing) return
            setProcessing(true)
            setTimeout(() => setProcessing(false), 1500)
          }}
        >
          <SubmitButton processing={processing} startIcon="send" loadingText="Saving…">
            Save
          </SubmitButton>
        </form>
      </DemoSection>
    </DemoPage>
  )
}
