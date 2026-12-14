import * as React from "react"
import { PhoneInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Phone input",
  group: "Text inputs",
  order: 9,
  description: "Country picker (Maldives by default), formatting as you type, E.164 value.",
}

export default function PhoneInputDemo() {
  const [phone, setPhone] = React.useState<string | undefined>("+9607771234")
  return (
    <DemoPage>
      <DemoSection title="Basic" className="max-w-md gap-4 grid">
        <PhoneInput label="Mobile number" help={`Value: ${phone ?? "—"}`} value={phone} onValueChange={setPhone} />
        <PhoneInput label="ފޯނު ނަންބަރު" placeholder="777-1234" />
      </DemoSection>
      <DemoSection title="Options" className="max-w-md gap-4 grid">
        <PhoneInput
          label="South Asia only"
          countries={["MV", "LK", "IN", "BD", "PK", "NP"]}
          defaultValue="+94771234567"
        />
        <PhoneInput label="International format" international defaultValue="+9603001234" />
        <PhoneInput label="No country picker" countrySelect={false} />
      </DemoSection>
      <DemoSection title="States" className="max-w-md gap-4 grid">
        <PhoneInput label="Disabled" disabled defaultValue="+9603331234" />
        <PhoneInput label="With error" error="Enter a valid Maldivian mobile number" defaultValue="+960123" />
      </DemoSection>
    </DemoPage>
  )
}
