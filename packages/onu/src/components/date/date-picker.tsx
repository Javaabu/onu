"use client"

import * as React from "react"
import {
  compareAsc,
  endOfWeek,
  format as formatFns,
  getWeek,
  getWeekYear,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "date-fns"
import type { Matcher } from "react-day-picker"

import { DateCalendar } from "./date-calendar"
import { HiddenInput, PickerShell, type PickerFieldProps } from "./_picker-shell"
import { DEFAULT_DATE_FORMAT, formatDate, toISODate } from "./_utils"
import { withFormField } from "../form/with-form-field"
import { registerEnglish } from "../../i18n/english"
import { date as en_date } from "../../locales/en/date"
import { useControllableState } from "../../hooks/use-controllable-state"
import { useDateI18n } from "../../i18n/use-date-i18n"

registerEnglish({ date: en_date })

interface DayGridProps {
  /** Earliest selectable date. */
  min?: Date
  /** Latest selectable date. */
  max?: Date
  /** Extra disabled days (react-day-picker matchers, e.g. `{ dayOfWeek: [5] }`). */
  disabledDates?: Matcher | Matcher[]
  /** Overrides the locale's first day of the week. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Weekend days (0 = Sunday). Defaults to Friday and Saturday. */
  weekendDays?: number[]
}

/** `DatePicker` props for `mode="single"` (the default). */
export interface DatePickerSingleProps extends PickerFieldProps, DayGridProps {
  mode?: "single"
  /** Selected date (controlled). `null` is empty. */
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
  /** date-fns display format. Defaults to `dd/MM/yyyy`. */
  format?: string
  showWeekNumber?: boolean
}

/** `DatePicker` props for `mode="multiple"`. */
export interface DatePickerMultipleProps extends PickerFieldProps, DayGridProps {
  mode: "multiple"
  /** Selected dates (controlled), kept in ascending order. */
  value?: Date[]
  defaultValue?: Date[]
  onValueChange?: (value: Date[]) => void
  /** date-fns format for each date in the field. Defaults to `d MMM yyyy`. */
  format?: string
  /** Show the dates in the field up to this many, then "N dates selected". Default 2. */
  maxShown?: number
  /** Most dates that can be picked. */
  maxSelected?: number
}

/** `DatePicker` props for `mode="week"`. */
export interface DatePickerWeekProps extends PickerFieldProps, DayGridProps {
  mode: "week"
  /** First day of the selected week (controlled). `null` is empty. */
  value?: Date | null
  defaultValue?: Date | null
  /** Called with the first day of the week. */
  onValueChange?: (value: Date | null) => void
  /** Custom field text. Defaults to "Week 11, 2026 (8 Mar – 14 Mar)". */
  formatWeek?: (start: Date, end: Date) => string
}

/** `DatePicker` props for `mode="month"` and `mode="year"`. */
export interface DatePickerPeriodProps extends PickerFieldProps {
  mode: "month" | "year"
  /** First day of the selected month (or year) (controlled). `null` is empty. */
  value?: Date | null
  defaultValue?: Date | null
  /** Called with the first day of the month (or year). */
  onValueChange?: (value: Date | null) => void
  /** date-fns display format. Defaults to `MMMM yyyy` (or `yyyy` for years). */
  format?: string
  min?: Date
  max?: Date
}

/** `mode` picks what the field holds; `value` and `onValueChange` follow it. */
export type DatePickerProps =
  DatePickerSingleProps | DatePickerMultipleProps | DatePickerWeekProps | DatePickerPeriodProps

/**
 * A date field that opens a calendar (§25.1, §22). Popover on desktop, bottom
 * sheet on phones. Works controlled, uncontrolled, inside a `FormField`, and in
 * plain HTML forms via `name` (hidden inputs).
 *
 * - `mode="single"` (default): one date; the hidden input holds `yyyy-MM-dd`.
 * - `mode="multiple"`: any number of dates; clicking a day toggles it and the
 *   panel stays open until Done. Posts `name[]` inputs.
 * - `mode="week"`: clicking any day selects its week; the value and hidden
 *   input are the first day of the week.
 * - `mode="month"` / `"year"`: a 12-month (or 12-year) grid; the value is the
 *   first day of the period and the hidden input holds `yyyy-MM` (or `yyyy`).
 */
export const DatePicker = /* @__PURE__ */ withFormField(DatePickerControl)

function DatePickerControl(props: DatePickerProps) {
  switch (props.mode) {
    case "multiple":
      return <MultipleDates {...props} />
    case "week":
      return <WeekDates {...props} />
    case "month":
    case "year":
      return <PeriodDates {...props} granularity={props.mode} />
    default:
      return <SingleDate {...props} />
  }
}

function SingleDate({
  mode: _mode,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  format,
  min,
  max,
  disabledDates,
  weekStartsOn,
  weekendDays,
  showWeekNumber,
  placeholder,
  today,
  ...props
}: DatePickerSingleProps) {
  const { locale, t } = useDateI18n()
  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange)
  const display = value ? formatDate(value, format ?? DEFAULT_DATE_FORMAT, locale.dateFns) : null

  return (
    <PickerShell
      {...props}
      today={today}
      dataSlot="date-picker"
      display={display}
      placeholder={placeholder ?? t("date.selectDate")}
      panelLabel={t("date.chooseDate")}
      announcement={value ? t("date.selected", { value: formatDate(value, "PPPP", locale.dateFns) }) : ""}
      hidden={(name) => <HiddenInput name={name} value={value ? toISODate(value) : ""} />}
      onClear={() => setValue(null)}
    >
      {({ close }) => (
        <DateCalendar
          selected={value}
          onSelect={(date) => {
            setValue(date)
            close()
          }}
          min={min}
          max={max}
          disabledDates={disabledDates}
          weekStartsOn={weekStartsOn}
          weekendDays={weekendDays}
          showWeekNumber={showWeekNumber}
          today={today}
          initialFocus
        />
      )}
    </PickerShell>
  )
}

const NONE: Date[] = []

function MultipleDates({
  mode: _mode,
  value: valueProp,
  defaultValue = NONE,
  onValueChange,
  format = "d MMM yyyy",
  maxShown = 2,
  maxSelected,
  min,
  max,
  disabledDates,
  weekStartsOn,
  weekendDays,
  placeholder,
  today,
  ...props
}: DatePickerMultipleProps) {
  const { locale, t } = useDateI18n()
  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange)
  const count = value.length
  const summary = t("date.datesSelected", { count })
  const display =
    count === 0 ? null : count > maxShown ? summary : value.map((d) => formatDate(d, format, locale.dateFns)).join(", ")

  return (
    <PickerShell
      {...props}
      today={today}
      dataSlot="multiple-date-picker"
      display={display}
      placeholder={placeholder ?? t("date.selectDates")}
      panelLabel={t("date.chooseDates")}
      announcement={count ? summary : ""}
      hidden={(name) =>
        value.length ? (
          value.map((d) => <HiddenInput key={d.getTime()} name={`${name}[]`} value={toISODate(d)} />)
        ) : (
          <HiddenInput name={name} value="" />
        )
      }
      onClear={() => setValue([])}
    >
      <DateCalendar
        mode="multiple"
        selected={value}
        onSelect={(dates) => setValue([...dates].sort(compareAsc))}
        maxSelected={maxSelected}
        min={min}
        max={max}
        disabledDates={disabledDates}
        weekStartsOn={weekStartsOn}
        weekendDays={weekendDays}
        today={today}
        initialFocus
      />
    </PickerShell>
  )
}

function WeekDates({
  mode: _mode,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  weekStartsOn: weekStartsOnProp,
  formatWeek,
  min,
  max,
  disabledDates,
  weekendDays,
  placeholder,
  today,
  ...props
}: DatePickerWeekProps) {
  const { locale, t } = useDateI18n()
  const weekStartsOn = weekStartsOnProp ?? locale.weekStartsOn
  const options = { weekStartsOn, locale: locale.dateFns }
  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange)

  const start = value ? startOfWeek(value, options) : null
  const end = start ? endOfWeek(start, options) : null
  const describe = (s: Date, e: Date) =>
    formatWeek
      ? formatWeek(s, e)
      : `${t("date.weekLabel", { week: getWeek(s, options), year: String(getWeekYear(s, options)) })} (${formatDate(s, "d MMM", locale.dateFns)} – ${formatDate(e, "d MMM", locale.dateFns)})`
  const display = start && end ? describe(start, end) : null

  const modifiers = start
    ? {
        selected: { from: start, to: end! },
        range_start: start,
        range_end: end!,
        range_middle: { after: start, before: end! },
      }
    : {}

  return (
    <PickerShell
      {...props}
      today={today}
      dataSlot="week-picker"
      display={display}
      placeholder={placeholder ?? t("date.selectWeek")}
      panelLabel={t("date.chooseWeek")}
      announcement={display ? t("date.selected", { value: display }) : ""}
      hidden={(name) => <HiddenInput name={name} value={start ? toISODate(start) : ""} />}
      onClear={() => setValue(null)}
    >
      {({ close }) => (
        <DateCalendar
          mode="none"
          showWeekNumber
          weekStartsOn={weekStartsOn}
          weekendDays={weekendDays}
          min={min}
          max={max}
          disabledDates={disabledDates}
          today={today}
          defaultMonth={start ?? undefined}
          initialFocus
          modifiers={modifiers}
          // Hovering any day previews its whole week (CSS only, so the grid never re-renders under the pointer).
          classNames={{ grid: "[&_.rdp-week:hover_.rdp-day:not([data-outside])]:bg-muted/60" }}
          onDayClick={(day, mods) => {
            if (mods.disabled) return
            setValue(startOfWeek(day, options))
            close()
          }}
        />
      )}
    </PickerShell>
  )
}

function PeriodDates({
  mode: _mode,
  granularity,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  format,
  min,
  max,
  placeholder,
  today,
  ...props
}: DatePickerPeriodProps & { granularity: "month" | "year" }) {
  const { locale, t } = useDateI18n()
  const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange)
  const month = granularity === "month"
  const display = value ? formatDate(value, format ?? (month ? "LLLL yyyy" : "yyyy"), locale.dateFns) : null

  return (
    <PickerShell
      {...props}
      today={today}
      dataSlot={month ? "month-picker" : "year-picker"}
      display={display}
      placeholder={placeholder ?? t(month ? "date.selectMonth" : "date.selectYear")}
      panelLabel={t(month ? "date.chooseMonth" : "date.chooseYear")}
      announcement={display ? t("date.selected", { value: display }) : ""}
      hidden={(name) => <HiddenInput name={name} value={value ? formatFns(value, month ? "yyyy-MM" : "yyyy") : ""} />}
      onClear={() => setValue(null)}
    >
      {({ close }) => (
        <DateCalendar
          selected={value}
          minView={granularity}
          min={min}
          max={max}
          today={today}
          initialFocus
          onPeriodSelect={(date) => {
            setValue(month ? startOfMonth(date) : startOfYear(date))
            close()
          }}
        />
      )}
    </PickerShell>
  )
}
