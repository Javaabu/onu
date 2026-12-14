import * as React from "react"
import { TimePanel, TimePicker, type TimeValue } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { Dhivehi } from "./_dhivehi"

export const meta = {
  title: "Time picker",
  group: "Date and time",
  order: 2,
  description: "Steppers with ▲/▼, AM/PM, a clock-face hour grid and a minute grid (§25.2).",
}

export default function TimePickerDemo() {
  const [value, setValue] = React.useState<Date | null>(new Date(2026, 2, 12, 14, 30))
  const [time, setTime] = React.useState<TimeValue | null>({ hours: 9, minutes: 30 })
  return (
    <DemoPage>
      <DemoSection title="12-hour" className="max-w-md gap-4 grid">
        <TimePicker
          label="Prayer room opens at"
          help="Click the hour or the minute for a grid. A and P switch AM/PM."
          value={value}
          onValueChange={setValue}
        />
        <TimePicker label="Ferry departs" help="15-minute grid" minuteStep={15} />
      </DemoSection>

      <DemoSection title="24-hour" className="max-w-md gap-4 grid">
        <TimePicker label="Shift starts" hourCycle={24} defaultValue={new Date(2026, 2, 12, 6, 0)} />
      </DemoSection>

      <DemoSection title="States" className="max-w-md gap-4 grid">
        <TimePicker label="Required" required defaultValue={new Date(2026, 2, 12, 9, 0)} />
        <TimePicker
          label="With an error"
          error="Closing time must be after opening time."
          defaultValue={new Date(2026, 2, 12, 8, 0)}
        />
        <TimePicker label="Disabled" disabled defaultValue={new Date(2026, 2, 12, 17, 45)} />
      </DemoSection>

      <DemoSection
        title="Inline time panel"
        description="TimePanel: the panel inside the picker, for a card or a custom popover."
      >
        <TimePanel value={time} onValueChange={setTime} className="rounded-lg border" />
      </DemoSection>
      <DemoSection title="ދިވެހި" className="max-w-md gap-4 grid">
        <Dhivehi>
          <div dir="rtl" lang="dv">
            <TimePicker label="ހުޅުވާ ގަޑި" defaultValue={new Date(2026, 2, 12, 20, 15)} />
          </div>
        </Dhivehi>
      </DemoSection>
    </DemoPage>
  )
}
