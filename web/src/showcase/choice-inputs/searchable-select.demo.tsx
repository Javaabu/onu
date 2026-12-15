import * as React from "react"
import {
  AsyncSelect,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Icon,
  SearchableSelect,
  Select,
  TextInput,
  type ChoiceOption,
} from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { atolls, dvIslands, islands, islandsByAtoll, ministries } from "./_data"

export const meta = {
  title: "Searchable select",
  group: "Choice inputs",
  order: 2,
  description:
    "A select with a search field: several values, creating missing options, and fields that depend on another.",
}

const categories: ChoiceOption[] = [
  { value: "1", label: "Infrastructure" },
  { value: "2", label: "Health" },
  { value: "3", label: "Education" },
]

function delay<T>(value: T, ms = 400) {
  return new Promise<T>((resolve) => setTimeout(() => resolve(value), ms))
}

export default function SearchableSelectDemo() {
  const [atoll, setAtoll] = React.useState<string | null>(null)
  const [island, setIsland] = React.useState<string | null>(null)
  const [atoll2, setAtoll2] = React.useState("K")
  return (
    <DemoPage>
      <DemoSection title="Grouped options" className="max-w-md gap-4 grid">
        <SearchableSelect
          label="Island"
          help="Try typing “male” — it finds Malé, Hulhumalé and Villimalé."
          options={islands}
          clearable
          placeholder="Select an island"
        />
        <SearchableSelect
          label="Ministry"
          required
          options={ministries.map((m) => ({ value: m, label: m, icon: <Icon name="building" /> }))}
        />
      </DemoSection>
      <DemoSection
        title="Thaana search"
        description="The search field types Thaana from a Latin keyboard."
        className="max-w-md gap-4 grid"
      >
        <SearchableSelect label="ރަށް" options={dvIslands} thaana placeholder="ރަށެއް އިޚްތިޔާރު ކުރައްވާ" />
      </DemoSection>
      <DemoSection title="States" className="max-w-md gap-4 grid">
        <SearchableSelect label="Disabled" disabled options={islands} defaultValue="male" />
        <SearchableSelect label="Error" error="Select an island" options={islands} />
        <SearchableSelect label="Empty list" options={[]} />
        <SearchableSelect label="Large" options={islands} size="lg" />
      </DemoSection>
      <DemoSection
        title="Several values"
        description="Chips, select all, a maximum and Backspace to remove the last chip."
        className="max-w-md gap-4 grid"
      >
        <SearchableSelect
          label="Service islands"
          help="Submits islands[] for Laravel."
          multiple
          name="islands"
          options={islands}
          defaultValue={["male", "hulhumale"]}
        />
        <SearchableSelect
          label="Ministries"
          help="Up to 3; extra chips collapse into “+N more”."
          multiple
          options={ministries}
          max={3}
          maxVisibleChips={2}
        />
        <SearchableSelect label="Disabled" disabled multiple options={islands} defaultValue={["hithadhoo", "male"]} />
        <SearchableSelect label="Error" error="Pick at least one island" required multiple options={islands} />
        <SearchableSelect label="ރަށްތައް" multiple options={dvIslands} thaana defaultValue={["male"]} />
      </DemoSection>
      <DemoSection
        title="Creating options"
        description="Type something that isn't in the list and create it, inline or through a dialog."
        className="max-w-md gap-4 grid"
      >
        <SearchableSelect
          label="Category"
          help="Try “Tourism”."
          options={categories}
          onCreate={(label) =>
            new Promise<ChoiceOption>((resolve) => setTimeout(() => resolve({ value: `new-${label}`, label }), 600))
          }
        />
        <SearchableSelect label="Tags" options={categories} multiple onCreate={(label) => ({ value: label, label })} />
        <SearchableSelect
          label="Vendor"
          help="Opens a dialog."
          options={[
            { value: "v1", label: "Maldives Ports Ltd" },
            { value: "v2", label: "State Trading Organization" },
          ]}
          renderCreateDialog={({ query, open, onOpenChange, onCreated }) => (
            <CreateVendorDialog query={query} open={open} onOpenChange={onOpenChange} onCreated={onCreated} />
          )}
        />
      </DemoSection>
      <DemoSection
        title="Dependent fields"
        description="Options depend on another field; the value clears when that field changes."
        className="max-w-md gap-4 grid"
      >
        <Select label="Atoll" options={atolls} value={atoll} onValueChange={setAtoll} />
        <SearchableSelect
          label="Island"
          help={`Value: ${island ?? "none"}`}
          parentValue={atoll}
          parentLabel="an atoll"
          options={islandsByAtoll}
          value={island}
          onValueChange={setIsland}
          clearable
        />
      </DemoSection>
      <DemoSection
        title="Loaded per parent"
        description="Search the islands in the selected atoll."
        className="max-w-md gap-4 grid"
      >
        <Select label="Atoll" options={atolls} value={atoll2} onValueChange={(value) => setAtoll2(value ?? "")} />
        <AsyncSelect
          label="Islands"
          key={atoll2}
          multiple
          loadOptions={(query) =>
            delay({
              options: (islandsByAtoll[atoll2] ?? []).filter((o) =>
                String(o.label).toLowerCase().includes(query.toLowerCase()),
              ),
              hasMore: false,
            })
          }
        />
      </DemoSection>
    </DemoPage>
  )
}

function CreateVendorDialog({
  query,
  open,
  onOpenChange,
  onCreated,
}: {
  query: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (option: ChoiceOption) => void
}) {
  const [name, setName] = React.useState(query)
  const [tin, setTin] = React.useState("")
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New vendor</DialogTitle>
          <DialogDescription>The vendor is created and selected.</DialogDescription>
        </DialogHeader>
        <div className="gap-4 grid">
          <TextInput label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <TextInput label="TIN" value={tin} onChange={(e) => setTin(e.target.value)} placeholder="1000123GST001" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => onCreated({ value: `v-${Date.now()}`, label: name, description: tin })}>
            Create vendor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
