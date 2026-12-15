"use client"

import * as React from "react"
import { Direction } from "radix-ui"

import { DirectionOverrideContext } from "../i18n/direction-context"
import { useI18n } from "../i18n/use-i18n"
import { IconContext, type IconContextValue, type IconSource } from "../icons/icon-context"
import type { IconMap } from "../icons/types"
import { ThemeContext } from "./theme-context"
import type { ResolvedTheme, Theme } from "./theme-script"
import { ThemeProvider } from "./theme-provider"

export type Density = "compact" | "default" | "comfortable" | "touch"
export type LabelLayout = "stacked" | "inline"

/** Resource events that never fire on a link; router links reuse these names for visit callbacks. */
type NonLinkEvent = `on${"Load" | "Error" | "Progress" | "Cancel" | "Abort"}${"" | "Capture"}`

/**
 * The props Onu passes to a link: anchor attributes, with event handlers typed for any `Element`
 * and without resource events, so Inertia's and Next's `Link` fit without a cast.
 */
export type LinkProps = Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof React.DOMAttributes<HTMLAnchorElement>
> &
  Omit<React.DOMAttributes<Element>, NonLinkEvent> & { href: string; ref?: React.Ref<HTMLAnchorElement> }

/** Anything that renders a link: `"a"`, Inertia's `Link`, Next's `Link`, … (R16.2). */
export type LinkComponent = React.ElementType<LinkProps>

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
}

const fallbackContext: OnuContextValue = {
  density: "default",
  labelLayout: "stacked",
  linkComponent: "a",
  maps: {},
}

const OnuContext = React.createContext<OnuContextValue>(fallbackContext)

/**
 * Props of the root provider. A nested `OnuProvider` inherits every prop it doesn't set from the
 * one above it, never writes to `<html>` and leaves the theme to the outer provider.
 */
export interface OnuProviderProps {
  children?: React.ReactNode
  /**
   * Override the direction for Onu components. Defaults to the `@javaabu/i18n` locale's
   * (`rtl` for Dhivehi). Set `dir` on an element too, so logical utilities follow. For a
   * subtree in another language, use `<Locale>`.
   */
  dir?: "ltr" | "rtl"
  /** Default `"default"`. For part of a page, use `<Density>`. */
  density?: Density
  /** Default label layout for form fields (R3.31). Default `"stacked"`. */
  labelLayout?: LabelLayout
  /** Default `"a"`. */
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
   * Set `data-density` on `<html>` so portalled overlays inherit it. On by default for the root
   * provider and off for nested ones. Disable when Onu only controls part of a page. `lang` and
   * `dir` belong to `@javaabu/i18n`: call its `syncDocument()` (e.g. `subscribe(syncDocument)`),
   * or render them on the server.
   */
  syncDocument?: boolean
  /**
   * Manage the light / dark / system theme (`ThemeProvider` inside). `false` leaves the theme to
   * the app (next-themes, a fixed `.dark` class). Ignored by a nested provider, or one inside a
   * `ThemeProvider`: the outer one manages it.
   */
  theme?: boolean
  /** Theme when the user hasn't chosen one. Default `"system"`. */
  defaultTheme?: Theme
  /** Fix the theme: no persistence, the user's choice is ignored. */
  forcedTheme?: ResolvedTheme
  /** `localStorage` key for the user's choice. Default `"onu-theme"` (match it in `themeScript()`). */
  themeStorageKey?: string
}

/** The default Lucide icon set, once loaded. Shared by every provider on the page. */
let lucideDefaults: IconMap | undefined
let lucideDefaultsPromise: Promise<IconMap> | undefined

function loadLucideDefaults() {
  lucideDefaultsPromise ??= import("../icons/lucide-map").then((m) => (lucideDefaults = m.lucideIconMap))
  return lucideDefaultsPromise
}

/**
 * Root provider: theme, density, icons, links and map config in one place. Locale and direction
 * come from `@javaabu/i18n` (its `I18nProvider`'s translator, or the shared one); Radix components
 * follow its direction. A nested provider inherits what it doesn't set; for a subtree in another
 * language, use `<Locale>`.
 */
export function OnuProvider({
  children,
  dir: dirProp,
  density: densityProp,
  labelLayout: labelLayoutProp,
  linkComponent: linkComponentProp,
  icons: iconsProp,
  iconSources: iconSourcesProp,
  maps: mapsProp,
  syncDocument: syncDocumentProp,
  theme = true,
  defaultTheme,
  forcedTheme,
  themeStorageKey,
}: OnuProviderProps) {
  const outer = React.useContext(OnuContext)
  const nested = outer !== fallbackContext
  const outerIcons = React.useContext(IconContext)
  const outerTheme = React.useContext(ThemeContext)

  // Whatever a nested provider doesn't set, it takes from the one above it.
  const density = densityProp ?? outer.density
  const labelLayout = labelLayoutProp ?? outer.labelLayout
  const linkComponent = linkComponentProp ?? outer.linkComponent
  const maps = mapsProp ?? outer.maps
  const icons = iconsProp ?? outerIcons.icons
  const iconSources = iconSourcesProp ?? outerIcons.sources
  const syncDocument = syncDocumentProp ?? !nested
  const outerDir = React.useContext(DirectionOverrideContext)
  const dirOverride = dirProp ?? outerDir
  const { dir: localeDir } = useI18n()
  const dir = dirOverride ?? localeDir

  const value = React.useMemo<OnuContextValue>(
    () => ({
      density,
      labelLayout,
      linkComponent,
      maps,
    }),
    [density, labelLayout, linkComponent, maps],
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

  const tree = (
    <OnuContext.Provider value={value}>
      <DirectionOverrideContext.Provider value={dirOverride}>
        <Direction.DirectionProvider dir={dir}>
          <IconContext.Provider value={iconValue}>{children}</IconContext.Provider>
        </Direction.DirectionProvider>
      </DirectionOverrideContext.Provider>
    </OnuContext.Provider>
  )

  // One theme manager per page: a nested provider, or one inside a ThemeProvider, leaves it alone
  // (also when the outer provider opted out with theme={false}).
  if (!theme || nested || outerTheme) return tree
  return (
    <ThemeProvider defaultTheme={defaultTheme} forcedTheme={forcedTheme} storageKey={themeStorageKey}>
      {tree}
    </ThemeProvider>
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

/** `"ltr"` or `"rtl"`: the `@javaabu/i18n` locale's (or a `<Locale>`'s), unless `OnuProvider dir` overrides it. */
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
