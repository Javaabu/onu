---
id: TASK-1
title: >-
  Single root OnuProvider: fold in theme, make nesting work for scoped
  locale/direction
status: Done
assignee: []
created_date: '2026-12-07 08:55'
updated_date: '2026-12-09 06:45'
labels:
  - api
  - providers
  - dx
dependencies: []
references:
  - packages/onu/src/providers/onu-provider.tsx
  - packages/onu/src/providers/theme-provider.tsx
  - README.md
priority: medium
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Apps currently wrap themselves in both ThemeProvider and OnuProvider. Mantine, MUI and Ant Design ship one root provider with dark mode built in; Onu already has its own theme logic, so it should follow that model for a simpler API:

<OnuProvider locale="dv" linkComponent={Link} defaultTheme="system"><App /></OnuProvider>

OnuProvider gains defaultTheme, forcedTheme and themeStorageKey and renders the existing ThemeProvider internally, so useTheme(), themeScript() and localStorage persistence are unchanged. theme={false} opts out (apps using next-themes, or a fixed theme). A nested OnuProvider (syncDocument={false}) detects the outer theme context and does not manage the theme again. ThemeProvider stays exported for advanced use (no breaking change) but is dropped from README and docs examples.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 OnuProvider accepts defaultTheme, forcedTheme and themeStorageKey and manages light/dark/system theme without a separate ThemeProvider
- [x] #2 theme={false} disables Onu's theme handling entirely
- [x] #3 A nested OnuProvider does not create a second theme manager when an outer one exists
- [x] #4 ThemeProvider, useTheme and themeScript remain exported and behave as before; existing apps using both providers keep working
- [x] #5 Unit tests cover the new props, opt-out and nesting
- [x] #6 README, OnuProvider and ThemeProvider docs pages show the single-provider setup (Props tables updated)
- [x] #7 Changeset added
- [x] #8 A nested OnuProvider (or a scoped <Locale value="dv"> component, like <Density>) inherits every unset prop from the outer provider (linkComponent, density, labelLayout, icons, iconSources, maps, messages, query client store)
- [x] #9 Nested/scoped providers never write to <html> (syncDocument off by default when an outer provider exists); only the root syncs lang/dir/density
- [x] #10 A scoped locale renders a wrapper element with dir and lang so logical utilities and text flip in that subtree, and portalled overlays opened from it follow its direction
- [x] #11 Docs (rtl.md, dhivehi-and-locales.md) show an RTL Dhivehi section inside an English form; tests cover inheritance, no <html> writes and subtree direction
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Scope widened (2026-12-08): nested providers must also work for scoped locale/direction, e.g. an RTL Dhivehi section/card inside an English multilingual form. Today a nested <OnuProvider locale="dv"> (onu-provider.tsx:133) (1) defaults syncDocument=true and fights the root over <html lang/dir>, (2) renders no element, so DOM dir-driven logical utilities (ms-, text-start) don't flip, only Radix DirectionProvider consumers, and (3) doesn't inherit linkComponent, density, labelLayout, icons, iconSources, maps, messages or the query client store from the outer provider. Current workaround: <OnuProvider locale="dv" syncDocument={false} ...repeat root props><div dir="rtl" lang="dv">…</div></OnuProvider>. Target: a scoped <Locale value="dv"> (like <Density>) and/or a nested OnuProvider that does this correctly.

Do TASK-2 (move i18n to @javaabu/i18n) first or design with it: once Onu reads locale/direction from the i18n translator, a scoped <Locale> only passes a locale code down and the 'inherit locale/messages' part of AC #8 mostly disappears.

Implemented 2026-12-09 (not committed), on top of TASK-2 (@javaabu/i18n). AC text predating TASK-2 reinterpreted: no `locale`/`messages` props to inherit; <html> lang/dir is i18n's syncDocument, Onu's root only writes data-density (and the theme).

Decisions
- Theme: OnuProvider takes defaultTheme / forcedTheme / themeStorageKey / theme (default true) and wraps its tree in the unchanged ThemeProvider. It skips that when nested, when theme={false}, or when a ThemeContext already exists (app's own ThemeProvider), so there is one manager per page; a nested provider under an outer theme={false} doesn't start one either. ThemeContext moved to src/providers/theme-context.ts (not exported from the root) so OnuProvider can detect it; ThemeProvider/useTheme/themeScript behave as before.
- Nesting: OnuProvider props default to undefined and resolve prop ?? outer (OnuContext / IconContext / DirectionOverrideContext); nested = OnuContext isn't the fallback. syncDocument defaults to !nested. Nested providers share the outer queryClientStore.
- Scoped locale: `<Locale value dir? asChild?>` (src/providers/locale.tsx) is the one way; OnuProvider gets no locale prop (it renders no element, so it can't carry lang/dir). Locale provides LocaleScopeContext {locale, lang, dir} (src/i18n/locale-scope.ts), DirectionOverrideContext and Radix DirectionProvider, and renders div/Slot with lang + dir. It calls translator.loadLocale(locale) so i18n loaders fetch the lines; never setLocale, never <html>.
- Per-call locale: useI18n() uses scope?.locale ?? translator.getLocale() as the code for createTranslate (__/trans_choice with locale), getConventions, getDirection; it now also returns `localeCode` (translator spelling). Places that called translator.getLocale() directly now use localeCode: useDateI18n (getDateFnsLocale), useChartFormat (currencyWording -> formatCurrency), FullCalendar (fullCalendarLocale), useExportRows. New public hook useLocaleCode() for app code inside a <Locale>.
- Portals: Radix portals render in <body>, outside the wrapper, and Dialog/Popover content doesn't set dir. usePortalLocale() returns {lang, dir} inside a <Locale> (empty elsewhere, so nothing changes for normal pages); spread on every portalled content element: ui/{popover,hover-card,dialog,select,tooltip,dropdown-menu(+sub),drawer,alert-dialog,sheet,context-menu(+sub),menubar(+sub)} (marked // onu:), Modal, BottomSheet, OverlayMenu, editor slash menu. Chosen over a portal container per Locale because a shared container would fix the DOM order of overlays at Locale mount time (stacking issues).
- Test helpers (renderWithOnu, onuWrapper) pass theme={false} so the `dark` option and theme-less tests are unaffected; test/setup also clears data-theme / color-scheme.

Docs/demo: new docs/providers/ (onu-provider.md, theme-provider.md, locale.md, _category_.json); installation-and-setup, dark-mode, theme-toggle, toast, design-and-density, rtl, dhivehi-and-locales, inertia-and-nextjs, rules-for-ai, both READMEs. Demo web/src/showcase/foundations/locale.demo.tsx (Dhivehi card in an English form, English block in a Dhivehi section); the date demos' Dhivehi helper now uses <Locale>. Changeset .changeset/single-root-provider-and-scoped-locale.md (minor; notes that apps toggling .dark themselves need theme={false}).

Sizes: core (OnuProvider) 1.24 -> 1.71 kB: budget raised 1.5 -> 2 kB on purpose, it now bundles ThemeProvider (the theme logic apps previously imported separately). admin form 83.46 -> 83.95, Modal 24.47 -> 24.52, Select 38.64 -> 38.67, Button 12 -> 12. No other budget changed.

Verification: lint, format:check, typecheck (incl. web), pnpm test (2849 passed), build + size, check-docs, build:web all pass. One run hit a sonner timer "window is not defined" unhandled error in toast.test.tsx (timing flake, not reproduced in 3 isolated runs or the next full run).

Not done: e2e/nextjs and web App.tsx still wrap ThemeProvider + OnuProvider (kept on purpose: that path must keep working, and the docs site's settings read useTheme above OnuProvider). A nested OnuProvider `density` changes context only; <Density> remains the way to scope density visually (documented).
<!-- SECTION:NOTES:END -->
