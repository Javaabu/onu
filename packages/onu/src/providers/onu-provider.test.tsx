import * as React from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import { createTranslator, translator as sharedTranslator, type Translator } from "@javaabu/i18n"
import { I18nProvider } from "@javaabu/i18n/react"
import { Direction } from "radix-ui"
import { afterEach, describe, expect, it } from "vitest"

import { registerEnglish } from "../i18n/english"
import { Icon } from "../icons/icon"
import type { IconComponentProps } from "../icons/types"
import { dv } from "../locales"
import { common as en_common } from "../locales/en/common"
import { messages as dvMessages } from "../locales/dv/messages"
import { Density, OnuProvider, useDirection, useLinkComponent, useOnu } from "./onu-provider"
import { useI18n } from "../i18n/use-i18n"

// Like a component, the probe registers the English text it uses.
registerEnglish({ common: en_common })

function Probe() {
  const onu = useOnu()
  const { t, locale } = useI18n()
  const dir = useDirection()
  const radixDir = Direction.useDirection()
  return (
    <div>
      <span data-testid="locale">{locale.code}</span>
      <span data-testid="dir">{dir}</span>
      <span data-testid="radix-dir">{radixDir}</span>
      <span data-testid="density">{onu.density}</span>
      <span data-testid="layout">{onu.labelLayout}</span>
      <span data-testid="maps">{JSON.stringify(onu.maps)}</span>
      <span data-testid="yes">{t("common.yes")}</span>
      <LinkProbe />
    </div>
  )
}

/** The provider's link component, created with createElement because it comes from context. */
function LinkProbe() {
  return React.createElement(useLinkComponent(), { href: "/home" }, "Home")
}

const text = (id: string) => screen.getByTestId(id).textContent

function withI18n(translator: Translator, ui: React.ReactNode) {
  return <I18nProvider translator={translator}>{ui}</I18nProvider>
}

afterEach(() => {
  act(() => sharedTranslator.setLocale("en"))
})

describe("OnuProvider", () => {
  it("falls back to English, LTR and plain links without a provider", () => {
    render(<Probe />)
    expect(text("locale")).toBe("en")
    expect(text("dir")).toBe("ltr")
    expect(text("density")).toBe("default")
    expect(text("layout")).toBe("stacked")
    expect(text("maps")).toBe("{}")
    expect(text("yes")).toBe("Yes")
    expect(screen.getByRole("link", { name: "Home" }).tagName).toBe("A")
    expect(document.documentElement).not.toHaveAttribute("lang")
  })

  it("follows the shared @javaabu/i18n translator's locale and direction, and re-renders when it changes", () => {
    sharedTranslator.load(dv, { locale: "dv" })
    render(
      <OnuProvider>
        <Probe />
      </OnuProvider>,
    )
    expect(text("dir")).toBe("ltr")
    act(() => sharedTranslator.setLocale("dv"))
    expect(text("locale")).toBe("dv")
    expect(text("dir")).toBe("rtl")
    expect(text("radix-dir")).toBe("rtl")
    expect(text("yes")).toBe(dvMessages.common.yes)
  })

  it("uses an I18nProvider's translator", () => {
    const translator = createTranslator({ locale: "dv", fallback: "en", messages: { dv } })
    render(
      withI18n(
        translator,
        <OnuProvider>
          <Probe />
        </OnuProvider>,
      ),
    )
    expect(text("locale")).toBe("dv")
    expect(text("dir")).toBe("rtl")
    expect(text("yes")).toBe(dvMessages.common.yes)
  })

  it("takes a direction override and settings", () => {
    const maps = { googleMapsApiKey: "key" }
    render(
      <OnuProvider dir="rtl" density="compact" labelLayout="inline" maps={maps}>
        <Probe />
      </OnuProvider>,
    )
    expect(text("locale")).toBe("en")
    expect(text("dir")).toBe("rtl")
    expect(text("radix-dir")).toBe("rtl")
    expect(text("density")).toBe("compact")
    expect(text("layout")).toBe("inline")
    expect(text("maps")).toBe(JSON.stringify(maps))
  })

  it("passes a direction override on to nested providers", () => {
    render(
      <OnuProvider dir="rtl">
        <OnuProvider density="compact">
          <Probe />
        </OnuProvider>
      </OnuProvider>,
    )
    expect(text("dir")).toBe("rtl")
    expect(text("radix-dir")).toBe("rtl")
  })

  it("loads its English lines as onu:: lines, keeping lines the app loaded", async () => {
    const translator = createTranslator({ locale: "en", fallback: "en" })
    // An override loaded before Onu feeds its English lines stays.
    translator.addLines({ "common.yes": "Yep" }, "en", "onu")
    render(
      withI18n(
        translator,
        <OnuProvider>
          <Probe />
        </OnuProvider>,
      ),
    )
    expect(text("yes")).toBe("Yep")
    await waitFor(() => expect(translator.__("onu::common.no")).toBe("No"))
    expect(translator.__("onu::common.yes")).toBe("Yep")
    // One loaded later wins too.
    act(() => translator.addLines({ "common.yes": "Yeah" }, "en", "onu"))
    expect(text("yes")).toBe("Yeah")
  })

  it("falls back to English for lines a locale doesn't have", () => {
    const { yes: _yes, ...common } = dvMessages.common
    const translator = createTranslator({ locale: "dv", fallback: "en" })
    translator.load({ "onu::common": common }, { locale: "dv" })
    render(
      withI18n(
        translator,
        <OnuProvider>
          <Probe />
        </OnuProvider>,
      ),
    )
    expect(text("yes")).toBe("Yes")
  })

  it("uses the app's link component", () => {
    const AppLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(function AppLink(
      { children, ...props },
      ref,
    ) {
      return (
        <a ref={ref} data-router-link="" {...props}>
          {children}
        </a>
      )
    })
    render(
      <OnuProvider linkComponent={AppLink}>
        <Probe />
      </OnuProvider>,
    )
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("data-router-link")
  })

  it("syncs density to <html> unless syncDocument is off, and leaves lang and dir to @javaabu/i18n", () => {
    const translator = createTranslator({ locale: "dv", fallback: "en" })
    const { unmount } = render(
      withI18n(
        translator,
        <OnuProvider density="touch">
          <Probe />
        </OnuProvider>,
      ),
    )
    const html = document.documentElement
    expect(html).not.toHaveAttribute("lang")
    expect(html).not.toHaveAttribute("dir")
    expect(html).toHaveAttribute("data-density", "touch")
    unmount()
    html.removeAttribute("data-density")

    render(
      <OnuProvider syncDocument={false}>
        <Probe />
      </OnuProvider>,
    )
    expect(html).not.toHaveAttribute("data-density")
  })

  it("supplies the default icon set and accepts a custom icon map", () => {
    const { container, rerender } = render(
      <OnuProvider>
        <Icon name="add" />
      </OnuProvider>,
    )
    expect(container.querySelector("svg.lucide[data-icon-name=add]")).toBeInTheDocument()
    const Custom = (props: IconComponentProps) => <svg data-custom="" {...props} />
    rerender(
      <OnuProvider icons={{ add: Custom }}>
        <Icon name="add" />
      </OnuProvider>,
    )
    expect(container.querySelector("svg[data-custom]")).toBeInTheDocument()
  })
})

describe("Density", () => {
  it("scopes a density mode to a subtree", () => {
    render(
      <Density value="compact" className="x">
        Rows
      </Density>,
    )
    const el = screen.getByText("Rows")
    expect(el).toHaveAttribute("data-density", "compact")
    expect(el).toHaveClass("x")
  })
})

describe("LinkComponent", () => {
  it("accepts a router Link that types handlers for any Element and reuses resource event names", () => {
    // Shaped like Inertia's Link: onClick for any Element, onProgress/onError/onCancel as visit callbacks.
    type RouterLinkProps = Omit<
      React.AnchorHTMLAttributes<HTMLElement>,
      "onClick" | "onProgress" | "onError" | "onCancel"
    > & {
      href?: string
      onClick?: (event: React.MouseEvent<Element>) => void
      onProgress?: (progress: { percentage: number } | undefined) => void
      onError?: (errors: Record<string, string>) => void
      onCancel?: () => void
    }
    const RouterLink = React.forwardRef<unknown, RouterLinkProps>(({ href, children }, _ref) => (
      <a href={href}>{children}</a>
    ))
    RouterLink.displayName = "RouterLink"

    render(
      <OnuProvider linkComponent={RouterLink} theme={false}>
        <span>ok</span>
      </OnuProvider>,
    )
    expect(screen.getByText("ok")).toBeInTheDocument()
  })
})
