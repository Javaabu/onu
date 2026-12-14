import * as React from "react"
import { Button, Card, DatePicker, Locale, Modal, NumberInput, Select, TextInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"

export const meta = {
  title: "Scoped locale",
  group: "Foundations",
  order: 5,
  description: "A Dhivehi RTL section inside an English form, with its own lang, dir and Onu text.",
}

const ATOLLS = [
  { value: "male", label: "މާލެ" },
  { value: "addu", label: "އައްޑޫ" },
  { value: "fuvahmulah", label: "ފުވައްމުލައް" },
]

export default function LocaleDemo() {
  return (
    <DemoPage>
      <DemoSection
        title="Dhivehi section in an English form"
        description={
          <>
            The card is <code>{'<Locale value="dv">'}</code>: its fields, the date picker, the select and the dialog
            read Dhivehi and lay out RTL, while the rest of the form (and the page) stays English.
          </>
        }
        className="max-w-xl gap-4 grid"
      >
        <form className="gap-4 grid" onSubmit={(event) => event.preventDefault()}>
          <TextInput label="Name (English)" name="name_en" />
          <DatePicker label="Date of birth" name="dob" />

          <Locale value="dv" asChild>
            <Card title="ދިވެހިން" description="ދިވެހި ބަހުން ފުރިހަމަކުރައްވާ">
              <div className="gap-4 grid">
                <TextInput label="ނަން" name="name_dv" thaana />
                <Select label="އަތޮޅު" name="atoll" options={ATOLLS} />
                <DatePicker label="އުފަން ތާރީޚު" name="dob_dv" />
                <NumberInput label="ފީ" name="fee" defaultValue={1250.5} />
                <Modal
                  title="ޔަގީންތޯ؟"
                  description="މި މަޢުލޫމާތު ފޮނުވާނަން"
                  trigger={
                    <Button type="button" variant="outline" className="justify-self-start">
                      ބަލާ
                    </Button>
                  }
                >
                  <p className="text-sm">ޑައިލޮގް ވެސް ކަނާތުން ވާތަށް.</p>
                </Modal>
              </div>
            </Card>
          </Locale>

          <Button type="submit" className="justify-self-start">
            Submit
          </Button>
        </form>
      </DemoSection>

      <DemoSection
        title="English inside a Dhivehi block"
        description="It works the other way round too: an English address block inside an RTL Dhivehi section."
        className="max-w-xl"
      >
        <Locale value="dv" className="gap-4 p-4 grid rounded-lg border">
          <TextInput label="ނަން" name="name" thaana />
          <Locale value="en" className="gap-4 p-4 grid rounded-md bg-muted">
            <TextInput label="Address in English" name="address_en" />
            <DatePicker label="Moving date" name="moving" />
          </Locale>
        </Locale>
      </DemoSection>
    </DemoPage>
  )
}
