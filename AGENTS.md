# Onu: notes for AI coding agents

Onu (`@javaabu/onu`) is Javaabu's React UI library: shadcn/ui (Radix base) and Tailwind CSS v4, RTL and Dhivehi first, WCAG 2.2 AA. This file is for agents working **on this repository**. Agents writing apps **with** Onu should read [`docs/guides/rules-for-ai.md`](docs/guides/rules-for-ai.md) (also at the top of the generated `llms.txt`).

[`CONTRIBUTING.md`](CONTRIBUTING.md) is the source of truth for conventions; [`REQUIREMENTS.md`](REQUIREMENTS.md) is the spec. Read both before larger changes.

## Layout

| Path                  | What                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `packages/onu`        | The library. `src/components/<group>/<name>.tsx` + `.test.tsx`; heavy entries in `src/{charts,maps,editor,calendar,media}` |
| `packages/onu/src/ui` | shadcn/ui primitives, now Onu-owned code: edit in place, mark upstream changes with `// onu:`                              |
| `packages/onu-mcp`    | MCP server that serves the docs to AI assistants                                                                           |
| `web`                 | Docs and demo site: `src/showcase/<group>/<name>.demo.tsx`, `src/pages/<group>/<name>.page.tsx`                            |
| `docs`                | Markdown docs, one page per component (`docs/<group>/<name>.md`)                                                           |
| `scripts/llms.mjs`    | Builds `llms.txt`, `llms-full.txt` and `docs/*.md` for AI assistants from `docs/`                                          |
| `scripts/boost.mjs`   | Copies the plugin skill into the package for Laravel Boost; `--check` checks each package ships its Boost files            |
| `e2e`, `figma`        | Playwright tests and the Next.js server-rendering fixture (`e2e/nextjs`), Figma plugin                                     |

## Commands

```bash
pnpm install
pnpm dev                                   # web app on :5173
pnpm --filter @javaabu/onu exec vitest run src/components/inputs   # focused unit tests
pnpm lint && pnpm format:check && pnpm typecheck
pnpm test                                  # library unit tests
pnpm --filter @javaabu/onu-mcp test        # MCP server tests
pnpm build && pnpm --filter @javaabu/onu size   # build + bundle budgets
pnpm build:web                             # docs site
node scripts/check-docs.mjs                # every component has a docs page with Props + Accessibility
node scripts/check-pack.mjs                # no test files in the npm tarballs
node scripts/check-optional-peers.mjs      # an app without the optional peers still builds (after pnpm build)
pnpm e2e:chromium                          # Playwright (a11y with axe, visual)
```

## Rules

- A component is done only with: light/dark, LTR/RTL, `dv` strings, `thaana` on free-text fields, tokens-only colours, `className`/`classNames`, `asChild` where the component renders one element an app may need to replace (links, buttons, triggers), axe-clean, unit tests, a demo, a docs page and a changeset (`.changeset/*.md`).
- Logical Tailwind utilities only (`ms-`, `pe-`, `start-`, `text-start`); ESLint rejects `left`/`right` ones. Theme tokens only, never raw colours.
- Icons through `<Icon name="…">` with semantic names; never render Lucide components or import `src/icons/lucide-map` in a component.
- No hard-coded English: strings live in `src/locales/{en,dv}/<namespace>.ts` in Laravel syntax (`:param`, `|` plurals) and reach apps as `onu::` lines of `@javaabu/i18n`; a module registers the English namespaces it uses with `registerEnglish(...)` and translates with `useI18n()`. Locale, direction and formatting conventions come from `@javaabu/i18n`, not from Onu. Inside a `<Locale>` use `useI18n().localeCode`, not `translator.getLocale()`, and spread `usePortalLocale()` onto portalled content.
- Every package export has a `size-limit` budget; raise it only on purpose and say why.
- Docs pages need a `## Props` table and a `## Accessibility` section (or a front-matter opt-out with a reason). Adding or renaming a docs page changes `llms.txt`; nothing to regenerate by hand.
- Don't reformat files you aren't changing. Generated files (`tokens.css`, `packages/*/docs`, `llms*.txt`) come from their scripts.

**Design-only does not mean stateless.** Follow the [architecture decision](docs/guides/design-system-boundary.md). Onu owns rendering, accessible interactions and transient UI state. Accept resolved data and capabilities and report user intent through callbacks. Collection changes, model binding, validation lookup, request payloads, submission and transport belong to the application or `@javaabu/forms`. Never import the form library into Onu.
