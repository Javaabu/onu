import { Autocomplete } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Autocomplete",
  group: "Text inputs",
  order: 16,
  description:
    "Free text with suggestions from a list or an API (WAI-ARIA combobox), optionally with a toggle button and a “Use …” row (editable select).",
}

const ISLANDS = [
  "Malé",
  "Hulhumalé",
  "Vilimalé",
  "Maafushi",
  "Thulusdhoo",
  "Addu City",
  "Fuvahmulah",
  "Kulhudhuffushi",
  "Thinadhoo",
  "Naifaru",
  "Eydhafushi",
  "Dhidhdhoo",
]

const DV_ISLANDS = ["މާލެ", "ހުޅުމާލެ", "ވިލިމާލެ", "މާފުށި", "ތުލުސްދޫ", "އައްޑޫ ސިޓީ", "ފުވައްމުލައް", "ކުޅުދުއްފުށި"]

const JOBS = [
  { value: "Software Engineer", description: "Technology" },
  { value: "Senior Software Engineer", description: "Technology" },
  { value: "Customs Officer", description: "Government" },
  { value: "Ferry Captain", description: "Transport" },
  { value: "Resort Manager", description: "Tourism" },
  { value: "Marine Biologist", description: "Science" },
]

/** Simulates a server search with latency. */
async function searchJobs(query: string, { signal }: { signal: AbortSignal }) {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 600)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
  return JOBS.filter((j) => j.value.toLowerCase().includes(query.toLowerCase()))
}

const TITLES = [
  "Director",
  "Deputy Director",
  "Assistant Director",
  "Senior Project Officer",
  "Project Officer",
  "Intern",
]

export default function AutocompleteDemo() {
  return (
    <DemoPage>
      <DemoSection
        title="Static list"
        description="Type, then use ↑/↓ and Enter. Anything else you type is kept."
        className="max-w-md gap-4 grid"
      >
        <Autocomplete label="Island" suggestions={ISLANDS} placeholder="Start typing an island" />
        <Autocomplete label="ރަށް" thaana thaanaToggle suggestions={DV_ISLANDS} openOnFocus />
      </DemoSection>
      <DemoSection
        title="Async search"
        description="Debounced, cancels stale requests, shows loading."
        className="max-w-md gap-4 grid"
      >
        <Autocomplete label="Job title" suggestions={searchJobs} placeholder="e.g. engineer" />
      </DemoSection>
      <DemoSection
        title="Editable select"
        description="showToggleButton opens the full list; showCustomOption offers “Use …” for typed text; autoHighlight lets Enter pick the first row."
        className="max-w-md gap-4 grid"
      >
        <Autocomplete
          label="Job title"
          help="Pick a suggestion or type your own."
          suggestions={TITLES}
          showToggleButton
          showCustomOption
          autoHighlight
          emptyMessage="No options"
          placeholder="e.g. Director"
        />
        <Autocomplete label="Disabled" disabled suggestions={TITLES} showToggleButton defaultValue="Director" />
        <Autocomplete
          label="With error"
          error="Job title is required"
          suggestions={TITLES}
          showToggleButton
          showCustomOption
          autoHighlight
        />
        <Autocomplete
          label="މަޤާމު"
          suggestions={["ޑިރެކްޓަރ", "ޑެޕިއުޓީ ޑިރެކްޓަރ", "ޕްރޮޖެކްޓް އޮފިސަރ"]}
          thaana
          thaanaToggle
          showToggleButton
          showCustomOption
          autoHighlight
        />
      </DemoSection>
      <DemoSection title="States" className="max-w-md gap-4 grid">
        <Autocomplete label="Disabled" suggestions={ISLANDS} disabled defaultValue="Malé" />
        <Autocomplete
          label="With error"
          error="Choose an inhabited island"
          suggestions={ISLANDS}
          defaultValue="Kuda Bandos"
        />
      </DemoSection>
    </DemoPage>
  )
}
