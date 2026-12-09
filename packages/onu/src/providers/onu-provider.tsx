"use client"

import type { QueryClient } from "@tanstack/react-query"
import * as React from "react"
import { Direction } from "radix-ui"

import { DirectionOverrideContext } from "../i18n/direction-context"
import { useI18n } from "../i18n/use-i18n"
import { IconContext, type IconContextValue, type IconSource } from "../icons/icon-context"
import type { IconMap } from "../icons/types"

export type Density = "compact" | "default" | "comfortable" | "touch"
export type LabelLayout = "stacked" | "inline"

/** Anything that renders a link: `"a"`, Inertia's `Link`, Next's `Link`, … (R16.2). */
export type LinkComponent = React.ElementType<
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: React.Ref<HTMLAnchorElement> }
>

export interface MapsConfig {
  /** Google Maps JavaScript API key (R16.9). */
  googleMapsApiKey?: string
  /** Map ID for vector maps, advanced markers and cloud styling. */
  mapId?: string
  /** Separate Map ID used in dark mode. */
  darkMapId?: string
}

export interface OnuContextValue {
  density: Density
  labelLayout: LabelLayout
  linkComponent: LinkComponent
  maps: MapsConfig
  /** Holds this provider's fallback QueryClient, created on first use by `ApiSelect`. */
  queryClientStore?: { client?: QueryClient }
}

const fallbackContext: OnuContextValue = {
  density: "default",
  labelLayout: "stacked",
  linkComponent: "a",
  maps: {},
}

const OnuContext = React.createContext<OnuContextValue>(fallbackContext)

export interface OnuProviderProps {
  children?: React.ReactNode
  /**
   * Override the direction for Onu components. Defaults to the `@javaabu/i18n` locale's
   * (`rtl` for Dhivehi). Set `dir` on an element too, so logical utilities follow.
   */
  dir?: "ltr" | "rtl"
  density?: Density
  /** Default label layout for form fields (R3.31). */
  labelLayout?: LabelLayout
  linkComponent?: LinkComponent
  /**
   * Map semantic icon names to another set, e.g. `fontAwesomeIconMap()` (R6.5). Names not
   * in it use the default Lucide set, which loads on demand the first time a component
   * shows an icon chosen by name; pass `lucideIconMap` here to bundle it up front.
   */
  icons?: IconMap
  /** Extra icon sources for `DynamicIcon` and the icon picker (Iconify, FontAwesome). */
  iconSources?: IconSource[]
  maps?: MapsConfig
  /**
   * Set `data-density` on `<html>` so portalled overlays inherit it. Disable when Onu only
   * controls part of a page. `lang` and `dir` belong to `@javaabu/i18n`: call its
   * `syncDocument()` (e.g. `subscribe(syncDocument)`), or render them on the server.
   */
  syncDocument?: boolean
}

/** The default Lucide icon set, once loaded. Shared by every provider on the page. */
let lucideDefaults: IconMap | undefined
let lucideDefaultsPromise: Promise<IconMap> | undefined

function loadLucideDefaults() {
  lucideDefaultsPromise ??= import("../icons/lucide-map").then((m) => (lucideDefaults = m.lucideIconMap))
  return lucideDefaultsPromise
}

/**
 * Root provider: density, icons, links and map config in one place. Locale and direction come
 * from `@javaabu/i18n` (its `I18nProvider`'s translator, or the shared one); Radix components
 * follow its direction.
 */
export function OnuProvider({
  children,
  dir: dirProp,
  density = "default",
  labelLayout = "stacked",
  linkComponent = "a",
  icons,
  iconSources,
  maps,
  syncDocument = true,
}: OnuProviderProps) {
  // An outer provider's `dir` carries on into nested ones that don't set their own.
  const outerDir = React.useContext(DirectionOverrideContext)
  const dirOverride = dirProp ?? outerDir
  const { dir: localeDir } = useI18n()
  const dir = dirOverride ?? localeDir
  const [queryClientStore] = React.useState<{ client?: QueryClient }>({})

  const value = React.useMemo<OnuContextValue>(
    () => ({
      density,
      labelLayout,
      linkComponent,
      maps: maps ?? {},
      queryClientStore,
    }),
    [density, labelLayout, linkComponent, maps, queryClientStore],
  )

  React.useEffect(() => {
    if (syncDocument) document.documentElement.dataset.density = density
  }, [syncDocument, density])

  // The default Lucide set loads on demand, the first time an <Icon> needs a name from it,
  // so apps whose icons are all fixed glyphs (spinners, chevrons, close buttons) never load it.
  const [defaults, setDefaults] = React.useState(lucideDefaults)
  const mounted = React.useRef(true)
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const loadDefaults = React.useCallback(() => {
    void loadLucideDefaults().then((map) => {
      if (mounted.current) setDefaults(map)
    })
  }, [])
  const iconValue = React.useMemo<IconContextValue>(
    () => ({ icons, sources: iconSources, defaults, loadDefaults }),
    [icons, iconSources, defaults, loadDefaults],
  )

  return (
    <OnuContext.Provider value={value}>
      <DirectionOverrideContext.Provider value={dirOverride}>
        <Direction.DirectionProvider dir={dir}>
          <IconContext.Provider value={iconValue}>{children}</IconContext.Provider>
        </Direction.DirectionProvider>
      </DirectionOverrideContext.Provider>
    </OnuContext.Provider>
  )
}

/**
 * Onu context: density, label layout, link component and map config. Locale and direction
 * come from `@javaabu/i18n` (`useTranslation()` from `@javaabu/i18n/react`). Icons are the
 * exception: icon names that components choose at runtime (e.g. `<Button startIcon="add">`)
 * need `OnuProvider`, which loads the default icon set on demand. Fixed glyphs (spinners, close
 * buttons, chevrons) and the `Icon` exported from the package root work without it.
 */
export function useOnu() {
  return React.useContext(OnuContext)
}

/** `"ltr"` or `"rtl"`, from the `@javaabu/i18n` locale. */
export function useDirection() {
  return useI18n().dir
}

export function useLinkComponent() {
  return useOnu().linkComponent
}

export interface DensityProps extends React.HTMLAttributes<HTMLDivElement> {
  value: Density
}

/** Scopes a density mode to a subtree (R3.2). */
export function Density({ value, className, ...props }: DensityProps) {
  return <div data-density={value} className={className} {...props} />
}
