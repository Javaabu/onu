import * as React from "react"
import { OtpInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "OTP input",
  group: "Text inputs",
  order: 14,
  description: "One-time codes: numeric keyboard, SMS autofill, paste, auto-submit.",
}

export default function OtpInputDemo() {
  const [code, setCode] = React.useState("")
  const [verified, setVerified] = React.useState<string | null>(null)
  return (
    <DemoPage>
      <DemoSection
        title="Verify your phone"
        description="Paste “482 913” or type six digits; the form submits itself."
        className="gap-4 grid"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setVerified(code)
          }}
        >
          <OtpInput
            label="Verification code"
            help={verified ? `Submitted ${verified}` : "Sent by SMS to +960 777-1234"}
            value={code}
            onValueChange={setCode}
            autoSubmit
          />
        </form>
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
