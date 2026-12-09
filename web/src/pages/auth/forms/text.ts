import { en, dv } from "@javaabu/onu"
import { useTr } from "../../_shared/i18n"

export function useAuthText() {
  const tr = useTr()
  return (key: string) => tr(en["onu::auth"]?.[key] ?? key, dv["onu::auth"]?.[key] ?? key)
}
