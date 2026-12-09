import { AsyncSelect, FormField } from "@javaabu/onu"
import { DemoPage, DemoSection } from "../../components/demo"
import { islands } from "./_data"

export const meta = {
  title: "Async select",
  group: "Choice inputs",
  order: 4,
  description: "Search and page through options.",
}

async function loadOptions(query: string, { page }: { page: number }) {
  const matches = islands.filter((option) => String(option.label).toLowerCase().includes(query.toLowerCase()))
  const end = page * 5
  return { options: matches.slice(end - 5, end), hasMore: matches.length > end }
}

export default function AsyncSelectDemo() {
  return (
    <DemoPage>
      <DemoSection title="Paged search">
        <FormField label="Island">
          <AsyncSelect multiple clearable loadOptions={loadOptions} />
        </FormField>
      </DemoSection>
    </DemoPage>
  )
}
