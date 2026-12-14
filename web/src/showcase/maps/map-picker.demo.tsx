import * as React from "react"
import { useConventions, useTranslation } from "@javaabu/i18n/react"
import { onuTranslate } from "@javaabu/onu"
import { formatLatLng, MapPicker, type LatLng } from "@javaabu/onu/maps"

import { DemoPage, DemoSection } from "../../components/demo"
import { JAVAABU_OFFICE, searchIslands } from "./_data"

export const meta = {
  title: "Map picker",
  group: "Maps",
  order: 1,
  description:
    "Pick a point by clicking the map, dragging the pin, searching, using the device location or typing coordinates.",
}

export default function MapPickerDemo() {
  const { translator } = useTranslation()
  const t = onuTranslate(translator)
  const { numberLocale } = useConventions()
  const [value, setValue] = React.useState<LatLng | null>(JAVAABU_OFFICE)
  return (
    <DemoPage>
      <DemoSection
        title="In a form field"
        description="Submits location[lat] and location[lng]. The search box here searches a demo island list (try “Maafushi” or “ހިތަދޫ”)."
        className="grid"
      >
        <MapPicker
          fieldLabel="Business location"
          name="location"
          required
          help="Where customers can find you."
          value={value}
          onValueChange={setValue}
          search={searchIslands}
        />
        <p className="text-sm text-muted-foreground">Value: {value ? formatLatLng(value, t, numberLocale, 5) : "—"}</p>
      </DemoSection>
      <DemoSection title="Empty, with Thaana search" className="grid">
        <MapPicker fieldLabel="ތަން" search={searchIslands} thaana center={JAVAABU_OFFICE} />
      </DemoSection>
      <DemoSection title="Disabled" className="grid">
        <MapPicker
          fieldLabel="Registered address"
          disabled
          defaultValue={{ lat: 4.2105, lng: 73.5402 }}
          search={false}
        />
      </DemoSection>
      <DemoSection title="Error" className="grid">
        <MapPicker
          fieldLabel="Site location"
          error="Pick the site location on the map."
          required
          search={false}
          locate={false}
          center={JAVAABU_OFFICE}
        />
      </DemoSection>
    </DemoPage>
  )
}
