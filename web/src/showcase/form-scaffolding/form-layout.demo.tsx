import { Fieldset, FormGroup, Label, TextInput, Textarea } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Form group, fieldset and label",
  group: "Form scaffolding",
  order: 2,
  description: "Responsive field grids, titled (and collapsible) sections and labels with required/optional markers.",
}

export default function FormLayoutDemo() {
  return (
    <DemoPage>
      <DemoSection
        title="Form group columns"
        description="Columns follow the group's own width; resize the window."
        className="grid"
      >
        <FormGroup columns={3}>
          <TextInput label="First name" required defaultValue="Mohamed" />
          <TextInput label="Middle name" />
          <TextInput label="Last name" required defaultValue="Ibrahim" />
          <TextInput label="Address" fieldClassName="col-span-full" defaultValue="H. Seaview, Majeedhee Magu, Malé" />
        </FormGroup>
      </DemoSection>

      <DemoSection title="Fieldset variants" className="gap-6 grid">
        <Fieldset legend="Plain section" description="Default look, for simple forms.">
          <TextInput label="Island" defaultValue="Fuvahmulah" />
        </Fieldset>
        <Fieldset legend="Card section" variant="card" labelLayout="inline">
          <TextInput label="Atoll" defaultValue="Gnaviyani" />
          <Textarea label="Notes" help="Shown to the reviewer." />
        </Fieldset>
        <div className="gap-6 grid">
          <Fieldset legend="Separated 1" variant="separated">
            <TextInput label="Phone" type="tel" defaultValue="+960 7771234" dir="ltr" />
          </Fieldset>
          <Fieldset legend="Separated 2" variant="separated">
            <TextInput label="Email" type="email" dir="ltr" />
          </Fieldset>
        </div>
      </DemoSection>

      <DemoSection title="Collapsible and disabled sections" className="gap-6 grid">
        <Fieldset legend="Advanced settings" collapsible defaultOpen={false} variant="card">
          <TextInput label="Webhook URL" type="url" dir="ltr" placeholder="https://" />
        </Fieldset>
        <Fieldset legend="ދިވެހި ބައި" collapsible variant="card">
          <TextInput label="ނަން" thaana />
        </Fieldset>
        <Fieldset legend="Locked section" disabled variant="card">
          <TextInput label="Licence number" defaultValue="TL-2026-118" />
        </Fieldset>
      </DemoSection>

      <DemoSection title="Labels" className="gap-4 flex flex-wrap items-center">
        <Label htmlFor="l1" required>
          Required
        </Label>
        <Label htmlFor="l2" optional>
          Nickname
        </Label>
        <Label htmlFor="l3" invalid>
          Invalid
        </Label>
        <input id="l1" hidden readOnly />
        <input id="l2" hidden readOnly />
        <input id="l3" hidden readOnly />
      </DemoSection>
    </DemoPage>
  )
}
