import { Button, ButtonGroup, ButtonGroupSeparator } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Button group",
  group: "General",
  order: 3,
  description: "Group related actions horizontally or vertically, joined or spaced apart.",
}

export default function ButtonGroupDemo() {
  return (
    <DemoPage>
      <DemoSection title="Button groups" className="gap-4 grid">
        <ButtonGroup label="View">
          <Button variant="outline" startIcon="list">
            List
          </Button>
          <Button variant="outline" startIcon="grid">
            Grid
          </Button>
          <Button variant="outline" startIcon="kanban">
            Board
          </Button>
        </ButtonGroup>
        <ButtonGroup label="History">
          <Button variant="outline" size="icon" aria-label="Undo" startIcon="undo" />
          <ButtonGroupSeparator />
          <Button variant="outline" size="icon" aria-label="Redo" startIcon="redo" />
        </ButtonGroup>
        <ButtonGroup attached={false}>
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical" label="Zoom">
          <Button variant="outline" size="icon" aria-label="Zoom in" startIcon="zoom-in" />
          <Button variant="outline" size="icon" aria-label="Zoom out" startIcon="zoom-out" />
        </ButtonGroup>
      </DemoSection>
    </DemoPage>
  )
}
