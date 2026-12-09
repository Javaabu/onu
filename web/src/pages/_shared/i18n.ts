import { useTranslation } from "@javaabu/i18n/react"

/** True when the showcase is in Dhivehi. */
export function useDv() {
  return useTranslation().locale === "dv"
}

/** Picks the English or Dhivehi string: `tr("Users", "މެމްބަރުން")`. */
export function useTr() {
  const dv = useDv()
  return (en: string, dvText: string) => (dv ? dvText : en)
}
