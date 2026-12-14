import * as React from "react"
import { ReportingPeriodPicker, type ReportingPeriod } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { Dhivehi } from "./_dhivehi"

export const meta = {
  title: "Reporting-period picker",
  group: "Date and time",
  order: 10,
  description: "Monthly, quarterly, yearly or custom periods with a configurable financial-year start.",
}

export default function ReportingPeriodPickerDemo() {
  const [period, setPeriod] = React.useState<ReportingPeriod | null>(null)
  return (
    <DemoPage>
      <DemoSection title="Calendar year" className="max-w-md gap-4 grid">
        <ReportingPeriodPicker
          label="Revenue report (MVR)"
          name="period"
          help={period ? `${period.type}: ${period.from.toDateString()} – ${period.to.toDateString()}` : "No period"}
          value={period}
          onValueChange={setPeriod}
        />
      </DemoSection>
      <DemoSection
        title="Financial year from July"
        description="Quarters and years follow the financial year."
        className="max-w-md gap-4 grid"
      >
        <ReportingPeriodPicker label="Budget period" fiscalYearStartMonth={6} defaultType="quarterly" />
        <ReportingPeriodPicker label="Yearly only" fiscalYearStartMonth={6} types={["yearly"]} />
      </DemoSection>
      <DemoSection title="ދިވެހި" className="max-w-md gap-4 grid">
        <Dhivehi>
          <div dir="rtl" lang="dv">
            <ReportingPeriodPicker label="ރިޕޯޓުގެ މުއްދަތު" />
          </div>
        </Dhivehi>
      </DemoSection>
    </DemoPage>
  )
}
