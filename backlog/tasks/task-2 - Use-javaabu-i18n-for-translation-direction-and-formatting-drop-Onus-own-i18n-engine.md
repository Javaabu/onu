---
id: TASK-2
title: >-
  Use @javaabu/i18n for translation, direction and formatting; drop Onu's own
  i18n engine
status: Done
assignee: []
created_date: '2026-12-09 05:23'
updated_date: '2026-12-09 06:18'
labels:
  - i18n
  - breaking
dependencies: []
priority: medium
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Onu reimplements things @javaabu/i18n already does (Laravel-compatible translation, Dhivehi plurals, RTL detection, <html> lang/dir sync, loaders) and owns locale formatting that belongs in i18n. Make i18n a peer dependency and keep only Onu-specific UI concerns.

Depends on i18n TASK-1 (packages/i18n/backlog: 'Date, number and currency formatting with locale conventions') for the formatting and Dhivehi date-fns pieces. Shapes TASK-1 here: scoped <Locale> only needs to pass a locale code.

Cut / replace:
- src/i18n/translate.ts (createTranslator, interpolate, plural pick, mergeMessages) -> i18n Translator
- OnuLocale type and dir in BUILT_IN_LOCALES; provider dir logic -> isRtlLocale/getDirection
- OnuProvider writing lang/dir on <html> -> i18n syncDocument (Onu keeps data-density only)
- messages prop -> load()/addLines() under an onu:: namespace, overridable like any Laravel package
- locale="dv" lazy loader -> i18n loader
- Onu's useTranslation() -> i18n's (name clash today, different shapes)
- src/i18n/format.ts hooks, locales/date-fns-dv.ts, weekStartsOn/hourCycle/numberLocale -> i18n

Keep:
- en/dv UI strings for Onu components (incl. locales/*/date.ts picker labels), shipped as onu:: lines
- registerEnglish per-component English loading, as a thin layer feeding addLines (i18n has no tree-shaken equivalent)
- Thaana input, Radix DirectionProvider, scoped <Locale> (TASK-1)
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 @javaabu/i18n is a peerDependency; Onu components translate through the i18n translator (I18nProvider's instance when present, the shared one otherwise) and re-render on locale change
- [x] #2 All strings in src/locales/{en,dv} use Laravel syntax (:param, pipe/range plurals) under the onu:: namespace; app overrides via i18n load()/addLines() work; english-registry test still guarantees per-component English
- [x] #3 Onu's translate.ts, OnuLocale, mergeMessages, messages prop, lazy locale loader, format hooks and date-fns-dv are removed; components read direction, week start, hour cycle and number locale from i18n
- [x] #4 OnuProvider no longer writes lang/dir on <html> itself (docs point to i18n syncDocument); data-density sync stays
- [x] #5 Onu no longer exports useTranslation; migration notes map t('ns.key', {p}) to __('onu::ns.key', {p})
- [x] #6 Bundle budgets re-checked: an English-only page does not grow; size-limit changes explained
- [x] #7 dhivehi-and-locales.md, rtl.md, inertia-and-nextjs.md, rules-for-ai.md and demos updated; breaking changeset with migration steps
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented 2026-12-09 (not committed).

Decisions
- OnuProvider `locale` and `messages` props removed: the @javaabu/i18n translator is the single source of truth (setLocale / <html lang> / I18nProvider per subtree or per request), so apps' own __() and Onu never disagree. `dir` prop kept as an override (docs toolbar, English-in-RTL tests); it now flows through a DirectionOverrideContext and nested providers inherit it (groundwork for TASK-1's scoped <Locale>). OnuProvider writes only data-density; Radix DirectionProvider is fed from i18n's direction (or the override).
- Internals keep a thin `t(key, params)` (src/i18n/use-i18n.ts) over the translator rather than rewriting ~1,200 call sites: t("form.x") = __("onu::form.x"), numeric `count` = trans_choice; numeric params formatted with the locale's numberLocale (as before). Hooks: useI18n() / useDateI18n() (date-fns locale only in date components, so non-date bundles don't pull @javaabu/i18n/date-fns). locale.code is BCP 47 (en_GB -> en-GB); locale.dir is the locale's own direction, `dir` the effective one.
- registerEnglish feeds onu:: English lines into the shared translator at module eval and into any I18nProvider translator once an Onu component renders with it (effect), only adding keys the translator lacks, so app overrides win in either order. If a translator has no line yet (e.g. per-request SSR translator), the registered English line is used directly.
- Dhivehi plurals use explicit ranges ({1} …|[0,*] …) because Laravel's table has no dv rule. Placeholders handed to third-party templates (lightbox {index}, media-chrome {time}) are passed back in their syntax.
- @javaabu/onu/locales/dv now exports onu:: lines (default + named `dv`) for load()/loaders; root exports en/dv/locales (OnuLines), BUILT_IN_LOCALES without dir, and new onuTranslate(translator?) for public helpers that take Onu's t (trashActions, formatDistance, …).
- Export functions and fullCalendarLocale take locale codes + optional translator; dvFullCalendarLocale removed; export no longer bundles every locale. Currency wording comes from i18n formatCurrency (common.currency / chart.currency lines removed).
- peerDependency "@javaabu/i18n": "^0.2.0" assumes the formatting work ships as 0.2.0. devDependency (onu, web, e2e/nextjs) is link:; vitest and web vite configs dedupe react/react-dom because the linked checkout has its own React.

Sizes (Onu code only; @javaabu/i18n is a peer, ~5.7 kB brotli for core+react on its own): Button 12 -> 12 kB, FormField+TextInput 16.37 -> 16.61, Modal 24.24 -> 24.47, Select 38.38 -> 38.64, DataTable 79.04 -> 79.37, OnuProvider 1.25 -> 1.24, admin form 83.54 -> 83.46, locales/dv 13.24 -> 12, calendar 39.23 -> 26.64, export 30.99 -> 12.21. No budget changed.

Follow-ups: replace link: with the published @javaabu/i18n before merge (CI can't resolve ../../../i18n; Turbopack in e2e/nextjs also refuses the out-of-root symlink locally).
<!-- SECTION:NOTES:END -->
