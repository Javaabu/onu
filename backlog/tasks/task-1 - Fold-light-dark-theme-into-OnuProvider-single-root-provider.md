---
id: TASK-1
title: >-
  Single root OnuProvider: fold in theme, make nesting work for scoped
  locale/direction
status: To Do
assignee: []
created_date: '2026-12-07 08:55'
updated_date: '2026-12-09 05:23'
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
- [ ] #1 OnuProvider accepts defaultTheme, forcedTheme and themeStorageKey and manages light/dark/system theme without a separate ThemeProvider
- [ ] #2 theme={false} disables Onu's theme handling entirely
- [ ] #3 A nested OnuProvider does not create a second theme manager when an outer one exists
- [ ] #4 ThemeProvider, useTheme and themeScript remain exported and behave as before; existing apps using both providers keep working
- [ ] #5 Unit tests cover the new props, opt-out and nesting
- [ ] #6 README, OnuProvider and ThemeProvider docs pages show the single-provider setup (Props tables updated)
- [ ] #7 Changeset added
- [ ] #8 A nested OnuProvider (or a scoped <Locale value="dv"> component, like <Density>) inherits every unset prop from the outer provider (linkComponent, density, labelLayout, icons, iconSources, maps, messages, query client store)
- [ ] #9 Nested/scoped providers never write to <html> (syncDocument off by default when an outer provider exists); only the root syncs lang/dir/density
- [ ] #10 A scoped locale renders a wrapper element with dir and lang so logical utilities and text flip in that subtree, and portalled overlays opened from it follow its direction
- [ ] #11 Docs (rtl.md, dhivehi-and-locales.md) show an RTL Dhivehi section inside an English form; tests cover inheritance, no <html> writes and subtree direction
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Scope widened (2026-12-08): nested providers must also work for scoped locale/direction, e.g. an RTL Dhivehi section/card inside an English multilingual form. Today a nested <OnuProvider locale="dv"> (onu-provider.tsx:133) (1) defaults syncDocument=true and fights the root over <html lang/dir>, (2) renders no element, so DOM dir-driven logical utilities (ms-, text-start) don't flip, only Radix DirectionProvider consumers, and (3) doesn't inherit linkComponent, density, labelLayout, icons, iconSources, maps, messages or the query client store from the outer provider. Current workaround: <OnuProvider locale="dv" syncDocument={false} ...repeat root props><div dir="rtl" lang="dv">…</div></OnuProvider>. Target: a scoped <Locale value="dv"> (like <Density>) and/or a nested OnuProvider that does this correctly.

Do TASK-2 (move i18n to @javaabu/i18n) first or design with it: once Onu reads locale/direction from the i18n translator, a scoped <Locale> only passes a locale code down and the 'inherit locale/messages' part of AC #8 mostly disappears.
<!-- SECTION:NOTES:END -->
