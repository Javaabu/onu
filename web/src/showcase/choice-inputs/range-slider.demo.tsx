import * as React from "react"
import { RangeSlider } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Range slider",
  group: "Choice inputs",
  order: 13,
  description: "One value or a range, with marks and value labels. Mirrors in RTL.",
}

const mvr = new Intl.NumberFormat("en-MV", { style: "currency", currency: "MVR", maximumFractionDigits: 0 })

export default function RangeSliderDemo() {
  const [price, setPrice] = React.useState<number[]>([1500, 6000])
  return (
    <DemoPage>
      <DemoSection title="Range" className="max-w-md gap-8 grid w-full">
        <RangeSlider
          label="Monthly rent"
          help={`${mvr.format(price[0]!)} – ${mvr.format(price[1]!)}`}
          min={0}
          max={20000}
          step={500}
          value={price}
          onValueChange={setPrice}
          formatValue={(v) => mvr.format(v)}
          showValue="always"
        />
      </DemoSection>
      <DemoSection title="Single value with marks" className="max-w-md gap-8 grid w-full">
        <RangeSlider
          label="Household size"
          min={1}
          max={10}
          defaultValue={4}
          marks={[
            { value: 1, label: "1" },
            { value: 5, label: "5" },
            { value: 10, label: "10+" },
          ]}
        />
        <RangeSlider label="Volume" disabled defaultValue={30} />
        <RangeSlider
          label="ބަޖެޓު"
          defaultValue={[20, 80]}
          marks={[
            { value: 0, label: "0" },
            { value: 100, label: "100" },
          ]}
        />
      </DemoSection>
    </DemoPage>
  )
}
