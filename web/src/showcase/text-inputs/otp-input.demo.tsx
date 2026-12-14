import * as React from "react"
import { OtpInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "OTP input",
  group: "Text inputs",
  order: 14,
  description: "One-time codes: numeric keyboard, SMS autofill, paste and completion.",
}

export default function OtpInputDemo() {
  const [completed, setCompleted] = React.useState<string | null>(null)
  return (
    <DemoPage>
      <DemoSection
        title="Verify your phone"
        description="Paste “482 913” or type six digits; the page receives the complete code."
        className="gap-4 grid"
      >
        <OtpInput
          label="Verification code"
          help={completed ? `Last completed code: ${completed}` : "Sent by SMS to +960 777-1234"}
          onComplete={setCompleted}
        />
      </DemoSection>
      <DemoSection title="Variants" className="gap-4 grid">
        <OtpInput label="Grouped (3–3)" groupSize={3} />
        <OtpInput label="4 digits, large (kiosk)" length={4} size="lg" />
        <OtpInput label="Voucher (letters and digits)" length={8} groupSize={4} alphanumeric size="sm" />
        <OtpInput label="ކޯޑު" length={6} />
      </DemoSection>
      <DemoSection title="States" className="gap-4 grid">
        <OtpInput label="Disabled" disabled defaultValue="123" />
        <OtpInput label="With error" error="This code has expired" defaultValue="999999" />
      </DemoSection>
    </DemoPage>
  )
}
