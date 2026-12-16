import * as React from "react"
import { Button } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Button",
  group: "General",
  order: 1,
  description: "Actions with variants, sizes, icons and loading feedback.",
}

const variants = ["default", "secondary", "outline", "ghost", "link", "destructive", "success", "warning"] as const
const sizes = ["xs", "sm", "default", "lg"] as const

export default function ButtonDemo() {
  const [loading, setLoading] = React.useState(false)
  return (
    <DemoPage>
      <DemoSection title="Variants">
        {variants.map((v) => (
          <Button key={v} variant={v}>
            {v}
          </Button>
        ))}
      </DemoSection>

      <DemoSection title="Sizes and icon buttons" className="items-center">
        {sizes.map((s) => (
          <Button key={s} size={s} startIcon="add">
            {s}
          </Button>
        ))}
        <Button size="icon" variant="outline" aria-label="Edit" startIcon="edit" />
        <Button size="icon-sm" variant="ghost" aria-label="Delete" startIcon="trash" />
      </DemoSection>

      <DemoSection title="Icons" description="Directional icons mirror in RTL.">
        <Button startIcon="back" variant="outline">
          Back
        </Button>
        <Button endIcon="arrow-right">Next</Button>
        <Button variant="success" startIcon="check">
          Approve
        </Button>
        <Button variant="warning" startIcon="warning">
          Suspend
        </Button>
        <Button variant="destructive" startIcon="trash">
          Delete
        </Button>
        <Button startIcon="save" lang="dv">
          ސޭވްކުރޭ
        </Button>
      </DemoSection>

      <DemoSection title="Loading and disabled">
        <Button
          loading={loading}
          loadingText="Saving…"
          startIcon="save"
          onClick={() => {
            setLoading(true)
            setTimeout(() => setLoading(false), 1500)
          }}
        >
          Click to save
        </Button>
        <Button loading variant="outline">
          Loading
        </Button>
        <Button disabled>Disabled</Button>
      </DemoSection>
    </DemoPage>
  )
}
