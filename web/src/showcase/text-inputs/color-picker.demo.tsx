import * as React from "react"
import { ColorPicker } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Colour picker",
  group: "Text inputs",
  order: 17,
  description: "Area, hue slider, hex field and presets. Opens as a bottom sheet on phones.",
}

export default function ColorPickerDemo() {
  const [colour, setColour] = React.useState<string | null>("#1f7a4d")
  return (
    <DemoPage>
      <DemoSection title="Basic" className="max-w-md gap-4 grid">
        <ColorPicker
          label="Brand colour"
          help={`Value: ${colour ?? "none"}`}
          value={colour}
          onValueChange={setColour}
        />
        <div
          className="h-12 rounded-lg border border-border"
          style={{ backgroundColor: colour ?? undefined }}
          aria-hidden="true"
        />
      </DemoSection>
      <DemoSection title="Options" className="max-w-md gap-4 grid">
        <ColorPicker
          label="Category colour"
          help="Custom presets"
          presets={["#0f766e", "#0369a1", "#7c3aed", "#be123c", "#ca8a04", "#4d7c0f"]}
        />
        <ColorPicker label="ކުލަ" defaultValue="#dc2626" presets={[]} />
      </DemoSection>
      <DemoSection title="States" className="max-w-md gap-4 grid">
        <ColorPicker label="Disabled" defaultValue="#2563eb" disabled />
        <ColorPicker label="With error" error="Choose a colour with more contrast" defaultValue="#fef9c3" />
      </DemoSection>
    </DemoPage>
  )
}
