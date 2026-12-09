import { useFormatDate as useI18nFormatDate } from "@javaabu/i18n/date-fns/react"
import { useFormatCurrency } from "@javaabu/i18n/react"

// Dates and amounts come from @javaabu/i18n's formatters (Dhivehi month names included);
// DV_MONTHS is for the few places that need just a month name.
export const DV_MONTHS = [
  "ޖަނަވަރީ",
  "ފެބްރުއަރީ",
  "މާރިޗު",
  "އޭޕްރީލް",
  "މެއި",
  "ޖޫން",
  "ޖުލައި",
  "އޮގަސްޓު",
  "ސެޕްޓެމްބަރު",
  "އޮކްޓޫބަރު",
  "ނޮވެމްބަރު",
  "ޑިސެމްބަރު",
]

/** `formatDate(date, withTime?)` in the active locale: "5 October 2026" / "5 އޮކްޓޫބަރު 2026". */
export function useFormatDate() {
  const formatDate = useI18nFormatDate()
  return (d: Date, withTime = false) => formatDate(d, withTime ? "d MMMM yyyy, HH:mm" : "d MMMM yyyy")
}

/** MVR amounts in the active locale's wording: "MVR 1,500.00" / "ރ. 1,500.00". */
export function useFormatMoney() {
  const formatCurrency = useFormatCurrency()
  return (n: number) => formatCurrency(n)
}
