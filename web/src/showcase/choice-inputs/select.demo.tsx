import * as React from "react"
import { Select, SelectGroup, SelectItem, SelectLabel } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { atolls } from "./_data"

export const meta = {
  title: "Select",
  group: "Choice inputs",
  order: 1,
  description: "For short lists. Pass options or compose SelectItem children.",
}

export default function SelectDemo() {
  const [atoll, setAtoll] = React.useState<string | null>("K")
  return (
    <DemoPage>
      <DemoSection title="Options array" className="max-w-md gap-4 grid">
        <Select
          label="Atoll"
          help={`Selected: ${atoll || "none"}`}
          options={atolls}
          value={atoll}
          onValueChange={setAtoll}
          clearable
        />
        <Select label="Gender" required options={["Female", "Male"]} placeholder="Select gender" />
      </DemoSection>
      <DemoSection title="Children and groups" className="max-w-md gap-4 grid">
        <Select label="Office" placeholder="Choose an office">
          <SelectGroup>
            <SelectLabel>Malé</SelectLabel>
            <SelectItem value="hq">Head office</SelectItem>
            <SelectItem value="hulhumale">Hulhumalé branch</SelectItem>
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>Atolls</SelectLabel>
            <SelectItem value="addu">Addu City branch</SelectItem>
            <SelectItem value="kulhudhuffushi">Kulhudhuffushi branch</SelectItem>
          </SelectGroup>
        </Select>
      </DemoSection>
      <DemoSection title="Sizes and states" className="max-w-md gap-4 grid">
        <Select aria-label="Small" size="sm" options={atolls} defaultValue="S" />
        <Select aria-label="Default" options={atolls} defaultValue="S" />
        <Select aria-label="Large" size="lg" options={atolls} defaultValue="S" position="popper" />
        <Select label="Disabled" disabled options={atolls} defaultValue="L" />
        <Select label="With error" error="Select the atoll you live in" options={atolls} />
      </DemoSection>
      <DemoSection title="Dhivehi" className="max-w-md gap-4 grid">
        <Select
          label="އަތޮޅު"
          options={atolls.map((a) => ({ value: a.value, label: String(a.description) }))}
          placeholder="އަތޮޅެއް އިޚްތިޔާރު ކުރައްވާ"
        />
      </DemoSection>
    </DemoPage>
  )
}
