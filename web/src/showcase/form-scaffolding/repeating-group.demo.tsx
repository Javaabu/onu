import * as React from "react"
import { FormGroup, Locale, RepeatingGroup, TextInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Repeating group",
  group: "Form scaffolding",
  order: 10,
  description: "Supply rows and action callbacks. Onu handles the controls, focus and announcements.",
}

interface LineItem {
  id: number
  item: string
  qty: string
  price: string
}

interface Member {
  id: number
  name: string
  relation: string
}

export default function RepeatingGroupDemo() {
  const nextId = React.useRef(3)
  const [items, setItems] = React.useState<LineItem[]>([
    { id: 1, item: "Fresh tuna (kg)", qty: "3", price: "85.00" },
    { id: 2, item: "Rihaakuru (jar)", qty: "1", price: "120.00" },
  ])
  const [members, setMembers] = React.useState<Member[]>([{ id: 1, name: "އާމިނަތު", relation: "މަންމަ" }])
  const total = items.reduce((sum, i) => sum + Number(i.qty || 0) * Number(i.price || 0), 0)

  const update = <T,>(set: React.Dispatch<React.SetStateAction<T[]>>, index: number, patch: Partial<T>) =>
    set((rows) => rows.map((r, i) => (i === index ? { ...r, ...patch } : r)))

  return (
    <DemoPage>
      <DemoSection title="Invoice line items" description="1 to 5 rows, reorderable." className="max-w-3xl grid">
        <RepeatingGroup<LineItem>
          label="Line items"
          items={items}
          limitsText={`${items.length} / 5`}
          canAdd={items.length < 5}
          canDuplicate={items.length < 5}
          canRemove={items.length > 1}
          collapsible
          onAdd={() => setItems([...items, { id: nextId.current++, item: "", qty: "1", price: "" }])}
          onDuplicate={(index) => {
            const copy = { ...items[index]!, id: nextId.current++ }
            setItems([...items.slice(0, index + 1), copy, ...items.slice(index + 1)])
          }}
          onRemove={(index) => setItems(items.filter((_, i) => i !== index))}
          onMove={(from, to) => {
            const reordered = items.slice()
            reordered.splice(from, 1)
            reordered.splice(to, 0, items[from]!)
            setItems(reordered)
          }}
          addLabel="Add line item"
        >
          {({ item, index }) => (
            <FormGroup columns={3}>
              <TextInput
                label="Item"
                name={`items[${index}][item]`}
                value={item.item}
                onChange={(e) => update(setItems, index, { item: e.target.value })}
              />
              <TextInput
                label="Quantity"
                name={`items[${index}][qty]`}
                inputMode="numeric"
                dir="ltr"
                value={item.qty}
                onChange={(e) => update(setItems, index, { qty: e.target.value })}
              />
              <TextInput
                label="Unit price"
                name={`items[${index}][price]`}
                inputMode="decimal"
                dir="ltr"
                endAddon="MVR"
                value={item.price}
                onChange={(e) => update(setItems, index, { price: e.target.value })}
              />
            </FormGroup>
          )}
        </RepeatingGroup>
        <p className="text-sm font-medium tabular-nums">
          Total: MVR {total.toLocaleString("en", { minimumFractionDigits: 2 })}
        </p>
      </DemoSection>

      <DemoSection title="ދިވެހި (Thaana fields)" className="max-w-2xl grid">
        <Locale value="dv">
          <RepeatingGroup<Member>
            label="އާއިލާގެ މެމްބަރުން"
            items={members}
            onAdd={() => setMembers([...members, { id: nextId.current++, name: "", relation: "" }])}
            onRemove={(index) => setMembers(members.filter((_, i) => i !== index))}
            itemLabel={(i) => `މެމްބަރު ${i + 1}`}
            addLabel="މެމްބަރެއް އިތުރުކުރޭ"
          >
            {({ item, index }) => (
              <FormGroup columns={2}>
                <TextInput
                  label="ނަން"
                  name={`members[${index}][name]`}
                  thaana
                  value={item.name}
                  onChange={(e) => update(setMembers, index, { name: e.target.value })}
                />
                <TextInput
                  label="ގާތްކަން"
                  name={`members[${index}][relation]`}
                  thaana
                  value={item.relation}
                  onChange={(e) => update(setMembers, index, { relation: e.target.value })}
                />
              </FormGroup>
            )}
          </RepeatingGroup>
        </Locale>
      </DemoSection>

      <DemoSection title="Empty and disabled" className="max-w-2xl gap-6 grid">
        <RepeatingGroup label="Attachments" items={[]}>
          {() => null}
        </RepeatingGroup>
        <RepeatingGroup
          label="Locked"
          items={items}
          onRemove={(index) => setItems(items.filter((_, i) => i !== index))}
          disabled
        >
          {({ item }) => <p className="text-sm text-muted-foreground">{item.item}</p>}
        </RepeatingGroup>
      </DemoSection>
    </DemoPage>
  )
}
