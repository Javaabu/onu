import * as React from "react"
import { SlugInput, TextInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Slug generator",
  group: "Text inputs",
  order: 15,
  description: "Generated from the title, editable on demand, with a URL preview. Works with Thaana titles.",
}

export default function SlugInputDemo() {
  const [title, setTitle] = React.useState("New ferry schedule for Hulhumalé")
  const [dvTitle, setDvTitle] = React.useState("ހުޅުމާލެ ފެރީގެ އާ ޝެޑިއުލް")
  return (
    <DemoPage>
      <DemoSection
        title="New post"
        description="The slug follows the title until you edit it. The lock button generates it again."
        className="max-w-lg gap-4 grid"
      >
        <TextInput label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <SlugInput label="Slug" source={title} prefix="https://example.mv/news/" />
      </DemoSection>
      <DemoSection title="Thaana title" className="max-w-lg gap-4 grid">
        <TextInput label="ސުރުޚީ" thaana thaanaToggle value={dvTitle} onChange={(e) => setDvTitle(e.target.value)} />
        <SlugInput label="ސްލަގް" source={dvTitle} prefix="https://example.mv/dv/news/" />
      </DemoSection>
      <DemoSection
        title="Edit page"
        description="An existing slug is kept until you unlock it."
        className="max-w-lg gap-4 grid"
      >
        <SlugInput
          label="Slug"
          source="Annual report 2025 (revised)"
          defaultValue="annual-report-2025"
          prefix="/reports/"
        />
        <SlugInput label="Disabled" source="Archived page" disabled prefix="/pages/" />
      </DemoSection>
    </DemoPage>
  )
}
