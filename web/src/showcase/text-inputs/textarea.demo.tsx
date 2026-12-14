import { Textarea } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = { title: "Textarea", group: "Text inputs", order: 12 }

export default function TextareaDemo() {
  return (
    <DemoPage>
      <DemoSection title="Auto-resizing" className="max-w-md gap-4 grid">
        <Textarea label="Remarks" help="Grows as you type." placeholder="Add your remarks" />
      </DemoSection>
      <DemoSection title="Counter and Thaana" className="max-w-md gap-4 grid">
        <Textarea label="Summary" showCount maxLength={280} />
        <Textarea label="ތަފްސީލު" thaana thaanaToggle showCount />
      </DemoSection>
    </DemoPage>
  )
}
