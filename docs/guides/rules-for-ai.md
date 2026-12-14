---
title: Rules for AI assistants
sidebar_position: 15
---

Short rules for AI coding assistants (and people) writing UI with Onu. They sit at the top of [`llms.txt`](./ai-assistants), and the Onu MCP server and Claude Code plugin hand them to the assistant before it writes code.

# Before writing code

- Look up a component's page before using it: `node_modules/@javaabu/onu/docs/<group>/<name>.md`, `onu_get_doc` in the MCP server, or the site's `llms.txt`. Each page has a **Props** table and an **Accessibility** section. Use only the props listed there.
- Prefer an Onu component over writing your own or using a shadcn/ui primitive directly. `llms.txt` lists every component with one line on what it is for. Only reach for `@javaabu/onu/primitives` (the shadcn/ui parts Onu is built on) to compose something Onu doesn't have.
- Don't add other UI kits (MUI, Chakra, Ant Design, Headless UI, a separate shadcn/ui copy) next to Onu.

# Setup

- One CSS entry: `@import "tailwindcss"; @import "@javaabu/onu/tailwind.css";` and, for the font pack, `@import "@javaabu/onu/fonts.css";`, which needs `npm install @fontsource-variable/inter @fontsource-variable/jetbrains-mono @fontsource-variable/noto-sans-thaana` first.
- Wrap the app once in `<OnuProvider>…</OnuProvider>`: it manages the light/dark theme too (`defaultTheme`, `forcedTheme`, `themeStorageKey`; `theme={false}` when next-themes or the server owns it), so don't add a separate `ThemeProvider`. It sets density and the theme on `<html>`; it has no `locale` prop. A nested `OnuProvider` inherits every prop it doesn't set and never writes to `<html>`.
- A section in another language (a Dhivehi card in an English form): wrap it in `<Locale value="dv">`, which puts `lang` and `dir` on its element and makes Onu components and their overlays inside translate, format and lay out in Dhivehi. Don't nest an `OnuProvider` with `dir`, add `dir`/`lang` by hand, or call `setLocale()` for it. In your own code inside it, pass `useLocaleCode()` as the locale to `__()`.
- Locale, direction and formatting come from `@javaabu/i18n` (a peer dependency). Set the locale there (`setLocale("dv")`, or `<html lang="dv">`), and keep `<html lang dir>` in step with `subscribe(syncDocument)`. For server rendering, give each request its own translator through `I18nProvider` from `@javaabu/i18n/react`.
- Dhivehi: `load(dv, { locale: "dv" })` with `import dv from "@javaabu/onu/locales/dv"`, or return it from an i18n `loader`. English needs nothing.
- Inertia or Next.js: pass the router's `Link` as `linkComponent` on `OnuProvider`; Onu's links and `href` props then use it.

# Imports

- Components, hooks and helpers come from `@javaabu/onu`. Heavy features have their own entry: `@javaabu/onu/charts`, `/maps`, `/editor`, `/calendar`, `/media`, `/export`, `/thaana`, `/icons/iconify`, `/icons/fontawesome`. The docs page's first code block shows the import.
- Never import from `@javaabu/onu/dist/...` or `@javaabu/onu/src/...`.

# Forms

- Follow the [design system boundary](./design-system-boundary). For integrated Laravel forms use `@javaabu/forms` with its Onu adapter. Supply data and action callbacks when using Onu directly.

- Pass `label`, `name`, `help` and `error` directly to Onu controls. Use `fieldLabel` for a separate heading when `label` is the caption on a checkbox or switch. Reserve explicit `FormField` for custom controls and adapters. Bracket names such as `items[0][name]` are supported. `FormField` wires the label, help, errors and ARIA. Don't hand-write `<label>`, error text or `aria-describedby`.
- Pass messages to each control’s `error` prop and busy state to `SubmitButton processing`. The Onu adapter in `@javaabu/forms` does this wiring automatically.
- Submit with `SubmitButton` (spinner, no double submit), not a plain `Button type="submit"`.
- Email and URL fields are `TextInput type="email"` / `type="url"` (LTR, the right keyboard and autofill, values left as entered). For everything else pick the specific input: `PasswordInput`, `PhoneInput`, `NumberInput`, `DatePicker`, `AsyncSelect` (caller-supplied options), `FileInput` (`upload` callback for instant uploads), and so on, rather than `TextInput type="…"`.
- Edit pages get `SaveBar`; index pages get `ListingPage` (or `DataTable` with `useListingState`).

# Dhivehi, Thaana and RTL

- Free-text fields that may hold Dhivehi take `thaana` (`<TextInput thaana />`, `<Textarea thaana />`; add `thaanaToggle` for the Thaana/Latin button). Never add `thaana` to email, password, URL, number, phone, OTP or code inputs; they stay LTR by design.
- Use logical Tailwind utilities only: `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`/`text-end`, `border-s`/`border-e`, `rounded-s-*`/`rounded-e-*`. Never `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left` or `text-right`. Flip transforms with `rtl:`.
- Sides are `side="start" | "end"`, not left/right.
- Components that report a value use `onValueChange(value)`; `onChange` is only ever the native event.
- Format dates, numbers and money with `useFormatDate` (`@javaabu/i18n/date-fns/react`), `useFormatNumber` and `useFormatCurrency` (MVR, `@javaabu/i18n/react`), not `toLocaleString` or hand-built strings. Numbers use Western digits in Dhivehi too.
- Built-in strings are `onu::` lines in `@javaabu/i18n` (Laravel syntax: `:param`, `one|other`). For your own strings use `useTranslation()` from `@javaabu/i18n/react` (`__("onu::common.save")` for Onu's), and override Onu's strings with `addLines({ "common.save": "…" }, "dv", "onu")`. Onu exports no `useTranslation`.

# Styling and theming

- Brand colour: set `--onu-primary` (one variable re-themes everything). Use the theme tokens (`bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`, `border`, `bg-card`, …), never fixed colours like `bg-blue-600` or hex values, so dark mode and themes keep working.
- Restyle with `className` (merged with tailwind-merge, yours wins) and `classNames={{ part: "…" }}` for parts. Reuse exported variants such as `buttonVariants`. Use `asChild` to render your own element. No `!important`, no inline styles for static values.
- Density (`compact` to `touch`) and dark mode come from the providers; don't hard-code heights or `dark:` colours on Onu components.

# Icons

- Use `<Icon name="search" />` and `startIcon="add"` / `endIcon="…"` props with semantic names, not imports from `lucide-react`. Give icons that carry meaning a `label`; icon-only buttons need an accessible name (`aria-label` or the component's `label` prop).
- Directional icons mirror in RTL on their own; don't flip them yourself.

# Accessibility (WCAG 2.2 AA)

- Onu components already handle roles, focus and keyboard. Don't remove focus rings, add `tabIndex` to non-interactive elements, or replace buttons with clickable `div`s.
- Announce async results with `toast()`, `announce()` or `LiveRegion`; hide text visually with `VisuallyHidden`, not `display: none`.
- Confirm destructive actions with `confirm()` / `useConfirm()` or the item's `confirm` option, not `window.confirm`.

# Bundle size

- Import only what you use; every entry is tree-shaken. Keep charts, maps, the editor, the calendar and media in their own entries (and lazy routes when they are big).

Use `AsyncSelect`, controlled listing state and `AuthShell` for display. Laravel option loaders, listing URL parameters and authentication forms belong to `@javaabu/forms`.
