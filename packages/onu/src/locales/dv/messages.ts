import type { Lines, Namespace } from "../../i18n/types"
import { common } from "./common"
import { form } from "./form"
import { input } from "./input"
import { date } from "./date"
import { choice } from "./choice"
import { file } from "./file"
import { editor } from "./editor"
import { map } from "./map"
import { chart } from "./chart"
import { listing } from "./listing"
import { overlay } from "./overlay"
import { layout } from "./layout"
import { display } from "./display"
import { thaana } from "./thaana"
import { auth } from "./auth"

export const messages: Record<Namespace, Lines> = {
  common,
  form,
  input,
  date,
  choice,
  file,
  editor,
  map,
  chart,
  listing,
  overlay,
  layout,
  display,
  thaana,
  auth,
}
