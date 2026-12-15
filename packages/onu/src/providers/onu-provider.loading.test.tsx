import { act, render, screen, waitFor } from "@testing-library/react"
import { SearchIcon } from "lucide-react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type * as ProviderModule from "./onu-provider"
import type * as IconModule from "../icons/icon"
import type * as I18nModule from "../i18n/use-i18n"

/** Fresh modules, so module-level caches (registered English, the shared translator, the default icon set) start empty. */
async function load() {
  vi.resetModules()
  const provider: typeof ProviderModule = await import("./onu-provider")
  const icon: typeof IconModule = await import("../icons/icon")
  const i18n: typeof I18nModule = await import("../i18n/use-i18n")
  const { I18nProvider } = await import("@javaabu/i18n/react")
  const { createTranslator, translator } = await import("@javaabu/i18n")
  return { ...provider, ...icon, ...i18n, I18nProvider, createTranslator, translator }
}

/** Renders `t(k)` with the given module's hook. */
function textOf(mod: typeof I18nModule) {
  return function Text({ k }: { k: string }) {
    return <>{mod.useI18n().t(k)}</>
  }
}

beforeEach(() => {
  document.documentElement.removeAttribute("dir")
})

describe("OnuProvider locales", () => {
  it("resolves English text from the components in use, without the full English locale", async () => {
    const mod = await load()
    const Text = textOf(mod)
    // Loading a component registers the English namespaces it uses.
    await import("../components/form/label")
    render(
      <mod.OnuProvider>
        <Text k="form.optional" />
      </mod.OnuProvider>,
    )
    expect(screen.getByText("(optional)")).toBeInTheDocument()
    expect(mod.translator.__("onu::form.optional")).toBe("(optional)")
    // Namespaces of components not in use stay out.
    expect(mod.translator.has("onu::map.map")).toBe(false)
  })

  it("updates fallback text when the app retries a failed Dhivehi load", async () => {
    const mod = await load()
    const Text = textOf(mod)
    await import("../components/form/label")
    const offline = new Error("offline")
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      let connected = false
      const translator = mod.createTranslator({
        locale: "dv",
        fallback: "en",
        loader: async (locale) => {
          if (locale !== "dv") return null
          if (!connected) throw offline
          return import("../locales/dv")
        },
      })
      await expect(translator.ready()).rejects.toBe(offline)
      render(
        <mod.I18nProvider translator={translator}>
          <mod.OnuProvider>
            <Text k="form.optional" />
          </mod.OnuProvider>
        </mod.I18nProvider>,
      )
      expect(screen.getByText("(optional)")).toBeInTheDocument()
      connected = true
      await act(() => translator.loadLocale("dv"))
      expect(document.body.textContent).toMatch(/[ހ-޿]/)
    } finally {
      log.mockRestore()
    }
  })

  it("loads Dhivehi through an @javaabu/i18n loader, in RTL from the first render", async () => {
    const mod = await load()
    const Text = textOf(mod)
    await import("../components/form/label")
    const translator = mod.createTranslator({
      locale: "dv",
      fallback: "en",
      loader: (locale) => (locale === "dv" ? import("../locales/dv") : null),
    })
    render(
      <mod.I18nProvider translator={translator}>
        <mod.OnuProvider>
          <Text k="form.optional" />
          <span data-testid="dir">
            <Dir mod={mod} />
          </span>
        </mod.OnuProvider>
      </mod.I18nProvider>,
    )
    expect(screen.getByTestId("dir")).toHaveTextContent("rtl")
    // English until the Dhivehi lines arrive.
    expect(screen.getByText("(optional)")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText("(optional)")).not.toBeInTheDocument())
    expect(document.body.textContent).toMatch(/[ހ-޿]/)
  })
})

function Dir({ mod }: { mod: typeof ProviderModule }) {
  return <>{mod.useDirection()}</>
}

describe("OnuProvider default icon set", () => {
  it("loads the default set on demand, with a same-sized placeholder until then", async () => {
    const { OnuProvider, Icon } = await load()
    const { container } = render(
      <OnuProvider>
        <Icon name="search" className="size-4" />
      </OnuProvider>,
    )
    const placeholder = container.querySelector("svg")!
    expect(placeholder).toHaveAttribute("data-icon-pending")
    expect(placeholder).toHaveAttribute("data-icon-name", "search")
    expect(placeholder).toHaveAttribute("aria-hidden", "true")
    expect(placeholder.getAttribute("class")).toContain("size-4")

    const { container: ref } = render(<SearchIcon />)
    const expected = ref.querySelector("svg")!.innerHTML
    await waitFor(() => expect(container.querySelector("svg")!.innerHTML).toBe(expected))
    expect(container.querySelector("svg")).not.toHaveAttribute("data-icon-pending")
  })

  it("does not load the set when every icon has an override or a fallback", async () => {
    const { OnuProvider, Icon } = await load()
    const Mine = (props: object) => <svg data-testid="mine" {...props} />
    render(
      <OnuProvider icons={{ add: Mine }}>
        <Icon name="add" />
        <Icon name="loading" fallback={<svg data-testid="fallback" />} />
      </OnuProvider>,
    )
    expect(screen.getByTestId("mine")).toBeInTheDocument()
    expect(screen.getByTestId("fallback")).toBeInTheDocument()
    expect(document.querySelector("[data-icon-pending]")).toBeNull()
  })

  it("resolves every name on the first render with icons={lucideIconMap}", async () => {
    const { OnuProvider, Icon } = await load()
    const { lucideIconMap } = await import("../icons/lucide-map")
    const { container } = render(
      <OnuProvider icons={lucideIconMap}>
        <Icon name="search" />
      </OnuProvider>,
    )
    expect(container.querySelector("svg")).not.toHaveAttribute("data-icon-pending")
    expect(container.querySelector("svg")!.getAttribute("class")).toContain("lucide-search")
  })
})
