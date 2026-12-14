import { ImageInput } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { scene } from "./_mock"

export const meta = { title: "Image input", group: "Files and media", order: 7 }

export default function ImageInputDemo() {
  return (
    <DemoPage>
      <DemoSection title="Empty and existing" className="gap-6 sm:grid-cols-2 grid w-full">
        <ImageInput label="Cover photo" help="JPG or PNG, up to 2 MB." alt="Cover photo" maxSize={2 * 1024 * 1024} />
        <ImageInput
          label="Guest house photo"
          alt="Guest house in Maafushi"
          defaultValue={scene("Guest house", 200)}
          removeName="remove_photo"
        />
      </DemoSection>
      <DemoSection title="Shapes" className="gap-6 sm:grid-cols-3 grid w-full">
        <ImageInput label="Square, 1:1" alt="Logo" shape="square" aspectRatio={1} />
        <ImageInput label="Circle" alt="Badge" shape="circle" defaultValue={scene("Badge", 140, 400, 400)} />
        <ImageInput label="Disabled" disabled alt="Banner" aspectRatio={16 / 9} />
      </DemoSection>
    </DemoPage>
  )
}
