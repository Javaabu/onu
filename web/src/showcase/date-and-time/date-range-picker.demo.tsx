import * as React from "react"
import { DateRangePicker, type DateRangeValue } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { Dhivehi } from "./_dhivehi"

export const meta = {
  title: "Date range",
  group: "Date and time",
  order: 4,
  description: "From and To fields; either may be empty; To is the end of its day (§25.4).",
}

export default function DateRangePickerDemo() {
  const [range, setRange] = React.useState<DateRangeValue>({ from: new Date(2026, 2, 1), to: null })
  return (
    <DemoPage>
      <DemoSection title="Dates" className="max-w-xl gap-4 grid">
        <DateRangePicker
          label="Leave period"
          help={`From ${range.from?.toLocaleString() ?? "—"} to ${range.to?.toLocaleString() ?? "—"}`}
          value={range}
          onValueChange={setRange}
          name="leave"
        />
        <DateRangePicker
          label="Reversed range"
          help="Shows the error message under the fields."
          defaultValue={{ from: new Date(2026, 2, 20), to: new Date(2026, 2, 10) }}
        />
      </DemoSection>
      <DemoSection title="Date-time range" className="max-w-xl gap-4 grid">
        <DateRangePicker label="Exam window" withTime hourCycle={24} />
      </DemoSection>
      <DemoSection
        title="Narrow column"
        description="Stacks when its container is narrow."
        className="max-w-56 gap-4 grid"
      >
        <DateRangePicker label="Period" labels={{ from: "Check-in", to: "Check-out" }} />
      </DemoSection>
      <DemoSection title="ދިވެހި" className="max-w-xl gap-4 grid">
        <Dhivehi>
          <div dir="rtl" lang="dv">
            <DateRangePicker
              label="ޗުއްޓީގެ މުއްދަތު"
              defaultValue={{ from: new Date(2026, 2, 1), to: new Date(2026, 2, 5) }}
            />
          </div>
        </Dhivehi>
      </DemoSection>
    </DemoPage>
  )
}
