import * as React from "react"
import { MapRadius, type MapRadiusValue } from "@javaabu/onu/maps"

import { DemoPage, DemoSection } from "../../components/demo"
import { JAVAABU_OFFICE } from "./_data"

export const meta = {
  title: "Map radius",
  group: "Maps",
  order: 2,
  description: "A centre and a radius, with drag handles on the map and a numeric field.",
}

export default function MapRadiusDemo() {
  const [value, setValue] = React.useState<MapRadiusValue | null>({
    center: JAVAABU_OFFICE,
    radius: 800,
  })
  return (
    <DemoPage>
      <DemoSection
        title="Delivery area"
        description="Submits area[lat], area[lng] and area[radius] in metres."
        className="grid"
      >
        <MapRadius
          fieldLabel="Delivery area"
          name="area"
          help="Orders outside this circle are not accepted."
          value={value}
          onValueChange={setValue}
          min={100}
          max={5000}
          step={50}
          zoom={14}
        />
      </DemoSection>
      <DemoSection title="Empty" description="Click the map to place the centre." className="grid">
        <MapRadius
          fieldLabel="Alert zone"
          tone="destructive"
          defaultRadius={1500}
          center={{ lat: 4.21, lng: 73.54 }}
          zoom={13}
        />
      </DemoSection>
      <DemoSection title="Disabled" className="grid">
        <MapRadius
          fieldLabel="Coverage"
          disabled
          defaultValue={{ center: { lat: 3.942, lng: 73.49 }, radius: 600 }}
          zoom={14}
        />
      </DemoSection>
    </DemoPage>
  )
}
