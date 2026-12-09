import * as React from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createTranslator, translator as sharedTranslator } from "@javaabu/i18n"
import { I18nProvider } from "@javaabu/i18n/react"
import { Direction } from "radix-ui"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { controllableMatchMedia } from "../../test/match-media"
import { useDateI18n } from "../i18n/use-date-i18n"
import { registerEnglish } from "../i18n/english"
import { useIconContext } from "../icons/icon-context"
import type { IconComponentProps } from "../icons/types"
import { dv } from "../locales"
import { common as en_common } from "../locales/en/common"
import { messages as dvMessages } from "../locales/dv/messages"
import { Modal } from "../components/overlays/modal"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Locale, useLocaleCode } from "./locale"
import { OnuProvider, useDirection, useLinkComponent, useOnu } from "./onu-provider"
import { ThemeProvider, useTheme } from "./theme-provider"

registerEnglish({ common: en_common })

const html = () => document.documentElement
const text = (id: string) => screen.getByTestId(id).textContent
const DARK_QUERY = "(prefers-color-scheme: dark)"

function Settings({ id }: { id: string }) {
  const onu = useOnu()
  const icons = useIconContext()
  const Link = useLinkComponent()
  return (
    <div data-testid={id}>
      {JSON.stringify({
        density: onu.density,
        labelLayout: onu.labelLayout,
        maps: onu.maps,
        link: typeof Link === "string" ? Link : "custom",
        icons: Object.keys(icons.icons ?? {}),
        sources: (icons.sources ?? []).map((s) => s.label),
      })}
    </div>
  )
}

function StoreProbe({ onStore }: { onStore: (store: unknown) => void }) {
  onStore(useOnu().queryClientStore)
  return null
}

/** What a component inside reads: its locale, direction and a translated and formatted value. */
function LocaleProbe({ id }: { id: string }) {
  const { t, locale, localeCode, dir } = useDateI18n()
  const radixDir = Direction.useDirection()
  return (
    <div data-testid={id}>
      {JSON.stringify({
        code: locale.code,
        localeCode,
        dir,
        radixDir,
        onuDir: useDirection(),
        yes: t("common.yes"),
        dateFns: locale.dateFns?.code ?? "default",
      })}
    </div>
  )
}

const json = (id: string) => JSON.parse(text(id)) as Record<string, unknown>

afterEach(() => {
  localStorage.clear()
  html().removeAttribute("data-density")
  act(() => sharedTranslator.setLocale("en"))
})

describe("OnuProvider theme", () => {
  let media: ReturnType<typeof controllableMatchMedia>
  beforeEach(() => {
    media = controllableMatchMedia(() => false)
  })
  afterEach(() => media.restore())

  function ThemeProbe() {
    const { theme, resolvedTheme, setTheme } = useTheme()
    return (
      <>
        <span data-testid="theme">{theme}</span>
        <span data-testid="resolved">{resolvedTheme}</span>
        <button type="button" onClick={() => setTheme("dark")}>
          Dark
        </button>
      </>
    )
  }

  it("manages light, dark and system without a ThemeProvider", async () => {
    render(
      <OnuProvider>
        <ThemeProbe />
      </OnuProvider>,
    )
    expect(text("theme")).toBe("system")
    expect(html()).toHaveAttribute("data-theme", "light")
    act(() => media.set((q) => q === DARK_QUERY))
    expect(html()).toHaveClass("dark")
    act(() => media.set(() => false))
    await userEvent.click(screen.getByRole("button", { name: "Dark" }))
    expect(html()).toHaveClass("dark")
    expect(localStorage.getItem("onu-theme")).toBe("dark")
  })

  it("takes defaultTheme, forcedTheme and themeStorageKey", async () => {
    localStorage.setItem("app-theme", "dark")
    const { unmount } = render(
      <OnuProvider themeStorageKey="app-theme" defaultTheme="light">
        <ThemeProbe />
      </OnuProvider>,
    )
    expect(text("theme")).toBe("dark")
    await userEvent.click(screen.getByRole("button", { name: "Dark" }))
    expect(localStorage.getItem("app-theme")).toBe("dark")
    expect(localStorage.getItem("onu-theme")).toBeNull()
    unmount()

    localStorage.clear()
    const second = render(
      <OnuProvider defaultTheme="dark">
        <ThemeProbe />
      </OnuProvider>,
    )
    expect(text("theme")).toBe("dark")
    second.unmount()

    render(
      <OnuProvider forcedTheme="dark">
        <ThemeProbe />
      </OnuProvider>,
    )
    expect(text("resolved")).toBe("dark")
    expect(html()).toHaveClass("dark")
  })

  it("leaves the theme alone with theme={false}", () => {
    html().classList.add("dark")
    render(
      <OnuProvider theme={false}>
        <ThemeProbe />
      </OnuProvider>,
    )
    // No provider: useTheme() is the read-only fallback and <html> keeps the app's class.
    expect(text("theme")).toBe("light")
    expect(html()).toHaveClass("dark")
    expect(html()).not.toHaveAttribute("data-theme")
  })

  it("doesn't manage the theme again when nested, or inside a ThemeProvider", async () => {
    render(
      <OnuProvider defaultTheme="light">
        <OnuProvider defaultTheme="dark" forcedTheme="dark">
          <ThemeProbe />
        </OnuProvider>
      </OnuProvider>,
    )
    // The outer provider's theme: the nested one's theme props are ignored.
    expect(text("theme")).toBe("light")
    expect(html()).not.toHaveClass("dark")
    await userEvent.click(screen.getByRole("button", { name: "Dark" }))
    expect(html()).toHaveClass("dark")
  })

  it("keeps working inside an app's ThemeProvider", async () => {
    render(
      <ThemeProvider storageKey="outer">
        <OnuProvider defaultTheme="dark">
          <ThemeProbe />
        </OnuProvider>
      </ThemeProvider>,
    )
    expect(text("theme")).toBe("system")
    await userEvent.click(screen.getByRole("button", { name: "Dark" }))
    expect(localStorage.getItem("outer")).toBe("dark")
    expect(localStorage.getItem("onu-theme")).toBeNull()
  })

  it("doesn't start a theme manager under an outer provider that opted out", () => {
    render(
      <OnuProvider theme={false}>
        <OnuProvider>
          <ThemeProbe />
        </OnuProvider>
      </OnuProvider>,
    )
    expect(html()).not.toHaveAttribute("data-theme")
  })
})

describe("nested OnuProvider", () => {
  const AppLink = ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a data-app="" {...props}>
      {children}
    </a>
  )
  const Plus = (props: IconComponentProps) => <svg {...props} />
  const source = { prefixes: ["x"], label: "X", render: () => null }

  it("inherits every prop it doesn't set", () => {
    render(
      <OnuProvider
        theme={false}
        density="compact"
        labelLayout="inline"
        linkComponent={AppLink}
        icons={{ add: Plus }}
        iconSources={[source]}
        maps={{ mapId: "m" }}
      >
        <Settings id="outer" />
        <OnuProvider>
          <Settings id="nested" />
        </OnuProvider>
        <OnuProvider density="touch" labelLayout="stacked">
          <Settings id="override" />
        </OnuProvider>
      </OnuProvider>,
    )
    expect(text("nested")).toBe(text("outer"))
    expect(json("nested")).toEqual({
      density: "compact",
      labelLayout: "inline",
      maps: { mapId: "m" },
      link: "custom",
      icons: ["add"],
      sources: ["X"],
    })
    expect(json("override")).toMatchObject({ density: "touch", labelLayout: "stacked", link: "custom", icons: ["add"] })
  })

  it("shares the outer provider's query client store", () => {
    const stores: unknown[] = []
    render(
      <OnuProvider theme={false}>
        <StoreProbe onStore={(s) => stores.push(s)} />
        <OnuProvider>
          <StoreProbe onStore={(s) => stores.push(s)} />
        </OnuProvider>
      </OnuProvider>,
    )
    expect(stores[0]).toBeDefined()
    expect(stores[1]).toBe(stores[0])
  })

  it("never writes to <html>: only the root syncs density", () => {
    render(
      <OnuProvider theme={false} density="compact">
        <OnuProvider density="touch">
          <Locale value="dv">
            <OnuProvider density="comfortable" />
          </Locale>
        </OnuProvider>
      </OnuProvider>,
    )
    expect(html()).toHaveAttribute("data-density", "compact")
    expect(html()).not.toHaveAttribute("lang")
    expect(html()).not.toHaveAttribute("dir")
  })
})

describe("Locale", () => {
  const user = () => userEvent.setup()

  function form(translator = createTranslator({ locale: "en", fallback: "en" }).load(dv, { locale: "dv" })) {
    return (
      <I18nProvider translator={translator}>
        <OnuProvider theme={false}>
          <LocaleProbe id="app" />
          <Locale value="dv" className="card" data-testid="section">
            <LocaleProbe id="scoped" />
            <Popover>
              <PopoverTrigger>Open popover</PopoverTrigger>
              <PopoverContent>Popover body</PopoverContent>
            </Popover>
            <Dialog>
              <DialogTrigger>Open dialog</DialogTrigger>
              <DialogContent>
                <DialogTitle>Dialog title</DialogTitle>
              </DialogContent>
            </Dialog>
          </Locale>
          <Popover>
            <PopoverTrigger>Open English popover</PopoverTrigger>
            <PopoverContent>English body</PopoverContent>
          </Popover>
        </OnuProvider>
      </I18nProvider>
    )
  }

  it("renders a wrapper with lang and dir and Radix's direction for its subtree", () => {
    render(form())
    const section = screen.getByTestId("section")
    expect(section.tagName).toBe("DIV")
    expect(section).toHaveAttribute("lang", "dv")
    expect(section).toHaveAttribute("dir", "rtl")
    expect(section).toHaveClass("card")
    expect(json("scoped")).toMatchObject({ dir: "rtl", radixDir: "rtl", onuDir: "rtl" })
    expect(json("app")).toMatchObject({ dir: "ltr", radixDir: "ltr", onuDir: "ltr" })
  })

  it("translates and formats in its locale while the app stays English", () => {
    const translator = createTranslator({ locale: "en", fallback: "en" }).load(dv, { locale: "dv" })
    render(form(translator))
    expect(json("scoped")).toMatchObject({ code: "dv", localeCode: "dv", yes: dvMessages.common.yes, dateFns: "dv" })
    expect(json("app")).toMatchObject({ code: "en", localeCode: "en", yes: "Yes" })
    expect(translator.getLocale()).toBe("en")
    expect(html()).not.toHaveAttribute("lang")
  })

  it("follows the app's translator when it changes, and the scope keeps its own locale", () => {
    sharedTranslator.load(dv, { locale: "dv" })
    render(
      <OnuProvider theme={false}>
        <Locale value="en">
          <LocaleProbe id="scoped" />
        </Locale>
        <LocaleProbe id="app" />
      </OnuProvider>,
    )
    act(() => sharedTranslator.setLocale("dv"))
    expect(json("app")).toMatchObject({ code: "dv", dir: "rtl" })
    expect(json("scoped")).toMatchObject({ code: "en", dir: "ltr", yes: "Yes" })
    expect(screen.getByTestId("scoped").parentElement).toHaveAttribute("dir", "ltr")
  })

  it("gives portalled overlays opened inside it its lang and dir", async () => {
    const u = user()
    render(form())
    await u.click(screen.getByRole("button", { name: "Open popover" }))
    const popover = screen.getByText("Popover body").closest("[data-slot=popover-content]")
    expect(popover).toHaveAttribute("dir", "rtl")
    expect(popover).toHaveAttribute("lang", "dv")
    // Portalled out of the wrapper, to <body>.
    expect(screen.getByTestId("section")).not.toContainElement(popover as HTMLElement)
  })

  it("gives dialogs its lang and dir; overlays outside it keep the page's", async () => {
    const u = user()
    render(form())
    await u.click(screen.getByRole("button", { name: "Open dialog" }))
    const dialog = screen.getByRole("dialog")
    expect(dialog).toHaveAttribute("dir", "rtl")
    expect(dialog).toHaveAttribute("lang", "dv")
    await u.keyboard("{Escape}")
    await u.click(screen.getByRole("button", { name: "Open English popover" }))
    const popover = screen.getByText("English body").closest("[data-slot=popover-content]")
    expect(popover).not.toHaveAttribute("lang")
    expect(popover).not.toHaveAttribute("dir")
  })

  it("translates Onu components' own text in portalled overlays", async () => {
    const u = user()
    const translator = createTranslator({ locale: "en", fallback: "en" }).load(dv, { locale: "dv" })
    render(
      <I18nProvider translator={translator}>
        <OnuProvider theme={false}>
          <Locale value="dv">
            <Modal title="ސުވާލު" trigger={<button type="button">Open modal</button>}>
              Body
            </Modal>
          </Locale>
        </OnuProvider>
      </I18nProvider>,
    )
    await u.click(screen.getByRole("button", { name: "Open modal" }))
    const dialog = screen.getByRole("dialog")
    expect(dialog).toHaveAttribute("dir", "rtl")
    expect(dialog).toHaveAttribute("lang", "dv")
    expect(screen.getByRole("button", { name: dvMessages.overlay.close })).toBeInTheDocument()
  })

  it("tells app code the scoped locale with useLocaleCode()", () => {
    function Code({ id }: { id: string }) {
      return <span data-testid={id}>{useLocaleCode()}</span>
    }
    render(
      <OnuProvider theme={false}>
        <Code id="app" />
        <Locale value="dv">
          <Code id="scoped" />
        </Locale>
      </OnuProvider>,
    )
    expect(text("app")).toBe("en")
    expect(text("scoped")).toBe("dv")
  })

  it("takes a direction override, a BCP 47 lang for underscored codes, and asChild", () => {
    render(
      <OnuProvider theme={false}>
        <Locale value="en_GB" dir="rtl" asChild>
          <fieldset data-testid="fs">
            <LocaleProbe id="scoped" />
          </fieldset>
        </Locale>
      </OnuProvider>,
    )
    const fs = screen.getByTestId("fs")
    expect(fs.tagName).toBe("FIELDSET")
    expect(fs).toHaveAttribute("lang", "en-GB")
    expect(fs).toHaveAttribute("dir", "rtl")
    expect(json("scoped")).toMatchObject({ localeCode: "en_GB", code: "en-GB", dir: "rtl" })
  })

  it("asks the translator's loader for its locale's lines", async () => {
    const translator = createTranslator({
      locale: "en",
      fallback: "en",
      loader: (locale) => (locale === "dv" ? Promise.resolve(dv) : null),
    })
    render(
      <I18nProvider translator={translator}>
        <OnuProvider theme={false}>
          <Locale value="dv">
            <LocaleProbe id="scoped" />
          </Locale>
        </OnuProvider>
      </I18nProvider>,
    )
    await waitFor(() => expect(json("scoped")).toMatchObject({ yes: dvMessages.common.yes }))
    expect(translator.getLocale()).toBe("en")
  })
})
