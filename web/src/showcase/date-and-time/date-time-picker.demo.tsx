import { DateTimePicker } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { Dhivehi } from "./_dhivehi"

export const meta = {
  title: "Date-time picker",
  group: "Date and time",
  order: 3,
  description: "Calendar plus a time chip that swaps in the time steppers (§25.3).",
}

export default function DateTimePickerDemo() {
  return (
    <DemoPage>
      <DemoSection title="Basic" className="max-w-md gap-4 grid">
        <DateTimePicker label="Council meeting starts" help="Pick a day, then the clock chip for the time." />
        <DateTimePicker
          label="Vessel arrival"
          name="arrives_at"
          help="Posts 2026-03-12T14:30:00"
          defaultValue={new Date(2026, 2, 12, 14, 30)}
        />
      </DemoSection>
      <DemoSection title="24-hour and custom format" className="max-w-md gap-4 grid">
        <DateTimePicker label="Flight departs (MLE)" hourCycle={24} minuteStep={10} format="d MMM yyyy, HH:mm" />
      </DemoSection>
      <DemoSection title="States" className="max-w-md gap-4 grid">
        <DateTimePicker label="Required" required error="Choose when the exam starts." />
        <DateTimePicker label="Disabled" disabled defaultValue={new Date(2026, 2, 12, 9, 0)} />
      </DemoSection>
      <DemoSection title="ދިވެހި" className="max-w-md gap-4 grid">
        <Dhivehi>
          <div dir="rtl" lang="dv">
            <DateTimePicker label="ބައްދަލުވުން ފަށާ ވަގުތު" defaultValue={new Date(2026, 2, 12, 10, 0)} />
          </div>
        </Dhivehi>
      </DemoSection>
    </DemoPage>
  )
}
