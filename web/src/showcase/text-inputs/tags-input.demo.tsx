import * as React from "react"
import { TagsInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Tags input",
  group: "Text inputs",
  order: 20,
  description: "Enter or comma adds, Backspace removes, paste splits a list.",
}

const TOPICS = ["Transport", "Tourism", "Fisheries", "Health", "Education", "Housing", "Climate", "Ferry"]
const DV_TOPICS = ["ދަތުރުފަތުރު", "ފަތުރުވެރިކަން", "މަސްވެރިކަން", "ސިއްހަތު", "ތަޢުލީމު", "ގޯތިގެދޮރު"]

export default function TagsInputDemo() {
  const [tags, setTags] = React.useState(["Transport", "Ferry"])
  return (
    <DemoPage>
      <DemoSection
        title="With suggestions"
        description="Try pasting: Health, Housing, Climate"
        className="max-w-lg gap-4 grid"
      >
        <TagsInput
          label="Topics"
          help={`${tags.length} selected`}
          value={tags}
          onValueChange={setTags}
          suggestions={TOPICS}
          placeholder="Add a topic"
        />
        <TagsInput label="ޓެގްތައް" thaana thaanaToggle suggestions={DV_TOPICS} defaultValue={["ދަތުރުފަތުރު"]} />
      </DemoSection>
      <DemoSection title="Options" className="max-w-lg gap-4 grid">
        <TagsInput label="Up to 3 keywords" max={3} defaultValue={["ferry", "schedule"]} />
        <TagsInput
          label="Atoll codes"
          help="Upper-cased; at least 2 characters"
          transform={(t) => (t.trim().length >= 2 ? t.trim().toUpperCase() : null)}
        />
      </DemoSection>
      <DemoSection title="States" className="max-w-lg gap-4 grid">
        <TagsInput label="Disabled" disabled defaultValue={["archived", "2024"]} />
        <TagsInput label="With error" error="Add at least one tag" />
      </DemoSection>
    </DemoPage>
  )
}
