import { PasswordInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Password input",
  group: "Text inputs",
  order: 3,
  description: "Show/hide toggle, Caps Lock warning and an optional strength meter.",
}

export default function PasswordInputDemo() {
  return (
    <DemoPage>
      <DemoSection
        title="Sign in"
        description="Turn Caps Lock on while typing to see the warning."
        className="max-w-md gap-4 grid"
      >
        <PasswordInput label="Password" placeholder="Your password" />
      </DemoSection>
      <DemoSection title="New password with strength meter" className="max-w-md gap-4 grid">
        <PasswordInput label="New password" help="At least 12 characters. Mix words, numbers and symbols." strength />
        <PasswordInput label="އާ ޕާސްވޯޑް" strength defaultValue="Hulhumale-2026" />
      </DemoSection>
      <DemoSection title="States" className="max-w-md gap-4 grid">
        <PasswordInput label="Disabled" disabled defaultValue="secret" />
        <PasswordInput label="With error" error="The password is incorrect" defaultValue="wrong" />
        <PasswordInput label="No toggle" toggleable={false} />
      </DemoSection>
    </DemoPage>
  )
}
