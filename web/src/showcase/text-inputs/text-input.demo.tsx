import { Icon, TextInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = { title: "Text input", group: "Text inputs", order: 1 }

export default function TextInputDemo() {
  return (
    <DemoPage>
      <DemoSection title="Basic" className="max-w-md gap-4 grid">
        <TextInput label="Name" placeholder="Ahmed Ali" />
        <TextInput label="Disabled" disabled defaultValue="Read only value" />
      </DemoSection>
      <DemoSection title="Addons" className="max-w-md gap-4 grid">
        <TextInput label="Search" startAddon={<Icon name="search" />} placeholder="Search records" />
        <TextInput label="Amount" inputMode="decimal" endAddon="MVR" placeholder="0.00" />
      </DemoSection>
      <DemoSection
        title="Thaana"
        description="Type on a Latin keyboard; Alt+Shift+T or the button switches to Latin."
        className="max-w-md gap-4 grid"
      >
        <TextInput label="ނަން" thaana thaanaToggle placeholder="ނަން ލިޔުއްވާ" />
        <TextInput label="Phonetic (Hassan Hameed)" thaana={{ keymap: "phonetic-hh" }} thaanaToggle />
        <TextInput label="Typewriter layout" thaana={{ keymap: "typewriter" }} thaanaToggle />
        <TextInput label="Paste converts Latin text" thaana={{ paste: "transliterate" }} thaanaToggle />
      </DemoSection>
      <DemoSection
        title="Email"
        description='type="email": email keyboard on phones, browser autofill, always LTR.'
        className="max-w-md gap-4 grid"
      >
        <TextInput label="Email" help="We send the receipt here." type="email" placeholder="aishath@example.mv" />
        <TextInput
          label="Work email"
          type="email"
          startAddon={<Icon name="mail" />}
          placeholder="ahmed.ali@javaabu.com"
        />
        <TextInput
          label="އީމެއިލް"
          help="The label is Thaana, but the address is still typed LTR."
          required
          type="email"
          startAddon={<Icon name="mail" />}
          defaultValue="mariyam@gov.mv"
        />
        <TextInput label="With error" error="Enter a valid email address" type="email" defaultValue="hassan@" />
      </DemoSection>
      <DemoSection
        title="URL"
        description='type="url": URL keyboard on phones, always LTR. The form decides how to format the address.'
        className="max-w-md gap-4 grid"
      >
        <TextInput label="Website" type="url" placeholder="example.mv" />
        <TextInput label="ވެބްސައިޓް" type="url" startAddon={<Icon name="link" />} defaultValue="https://gov.mv" />
        <TextInput
          label="Internal link"
          help="Use a text field for site-relative paths."
          inputMode="url"
          dir="ltr"
          placeholder="/news/ferry-schedule"
        />
        <TextInput
          label="With error"
          error="The URL must start with https://"
          type="url"
          defaultValue="ftp://files.example.mv"
        />
      </DemoSection>
    </DemoPage>
  )
}
