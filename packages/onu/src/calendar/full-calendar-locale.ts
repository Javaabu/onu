import type { FormatterInput, LocaleInput } from "@fullcalendar/core"
import { format, type Locale as DateFnsLocale } from "date-fns"
import { translator as sharedTranslator, type Translator } from "@javaabu/i18n"
import { getDateFnsLocale } from "@javaabu/i18n/date-fns"

import { createTranslate } from "../i18n/translate"
import { registerEnglish } from "../i18n/english"
import { date as en_date } from "../locales/en/date"

registerEnglish({ date: en_date })

interface FormatArg {
  date: { year: number; month: number; day: number; hour: number; minute: number }
}

/** A FullCalendar formatter that formats with date-fns, so Dhivehi month and day names work. */
function formatter(dateFns: DateFnsLocale | undefined, pattern: string): FormatterInput {
  return ((arg: FormatArg) => {
    const { year, month, day, hour, minute } = arg.date
    return format(new Date(year, month, day, hour, minute), pattern, { locale: dateFns })
  }) as FormatterInput
}

export interface FullCalendarLocaleOptions {
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  hourCycle?: 12 | 24
  /** The `@javaabu/i18n` translator to read lines and conventions from. Defaults to the shared one. */
  translator?: Translator
}

/**
 * Builds a FullCalendar locale for a locale code (default: the translator's current locale):
 * direction, week start, button and list texts, and date formats (via date-fns, since browsers
 * have no Dhivehi date data). Texts come from the translator's `onu::date` lines, so load
 * `@javaabu/onu/locales/dv` before building a Dhivehi one.
 */
export function fullCalendarLocale(locale?: string, options: FullCalendarLocaleOptions = {}): LocaleInput {
  const { translator = sharedTranslator } = options
  const code = locale ?? translator.getLocale()
  const conventions = translator.getConventions(code)
  const t = createTranslate(translator, code, conventions.numberLocale)
  const dateFns = getDateFnsLocale(code, translator)
  const twelve = (options.hourCycle ?? conventions.hourCycle) === 12
  return {
    code: code.replace(/_/g, "-"),
    direction: translator.getDirection(code),
    firstDay: options.weekStartsOn ?? conventions.weekStartsOn,
    buttonText: {
      prev: t("date.previousPeriod"),
      next: t("date.nextPeriod"),
      today: t("date.today"),
      month: t("date.monthView"),
      week: t("date.weekView"),
      day: t("date.dayView"),
      list: t("date.agendaView"),
    },
    weekText: t("date.weekShort"),
    weekTextLong: t("date.week"),
    allDayText: t("date.allDay"),
    moreLinkText: (count: number) => t("date.moreEvents", { count }),
    noEventsText: t("date.noEvents"),
    dayHeaderFormat: formatter(dateFns, "EEE"),
    dayPopoverFormat: formatter(dateFns, "PPPP"),
    slotLabelFormat: formatter(dateFns, twelve ? "h a" : "HH:mm"),
    eventTimeFormat: formatter(dateFns, twelve ? "h:mm a" : "HH:mm"),
    listDayFormat: formatter(dateFns, "EEEE"),
    listDaySideFormat: formatter(dateFns, "d MMMM yyyy"),
    weekNumberFormat: { week: "numeric" },
  }
}
