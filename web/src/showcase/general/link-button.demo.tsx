import { LinkButton } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Link button",
  group: "General",
  order: 2,
  description: "Navigation, external links and disabled links with button styling.",
}

export default function LinkButtonDemo() {
  return (
    <DemoPage>
      <DemoSection title="Link buttons">
        <LinkButton href="/components/form-scaffolding/form" startIcon="add">
          New application
        </LinkButton>
        <LinkButton href="/components/form-scaffolding/form" variant="outline" startIcon="back">
          All applications
        </LinkButton>
        <LinkButton href="https://www.gov.mv" external variant="link">
          gov.mv
        </LinkButton>
        <LinkButton href="#" disabled variant="secondary">
          Disabled link
        </LinkButton>
      </DemoSection>
    </DemoPage>
  )
}
