import * as React from "react"
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from "react-router"
import { load, translator } from "@javaabu/i18n"
import { OnuProvider, Spinner, Toaster, TooltipProvider } from "@javaabu/onu"
import dv from "@javaabu/onu/locales/dv"
import { DEMO_MAP_ID, googleMapsAdapter, MapProvider } from "@javaabu/onu/maps"

import { SearchProvider } from "./components/search"
import { BlocksPage } from "./components/blocks"
import { HarnessRoute } from "./components/harness"
import { EntryView, PageReady, SectionIndex, componentsSection, pagesSection } from "./components/views"
import { demos, pages } from "./registry"
import { SettingsProvider, useSettings } from "./settings"

/** The landing page has charts and form demos; load it as its own chunk so deep links skip it. */
const Home = React.lazy(() => import("./components/home").then((m) => ({ default: m.Home })))

function HomeRoute() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center">
          <Spinner size="lg" label="Loading…" className="text-muted-foreground" />
        </div>
      }
    >
      <Home />
      <PageReady />
    </React.Suspense>
  )
}

const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>(function RouterLink({ href, ...props }, ref) {
  return <Link ref={ref} to={href} {...props} />
})

/**
 * `VITE_GOOGLE_MAPS_FORCE=1` runs every map on the real Google Maps adapter even
 * without `VITE_GOOGLE_MAPS_API_KEY`, for local verification. Google then loads in
 * development mode (watermarked, "NoApiKeys" console warnings). Examples only: the
 * library still uses the placeholder when an app has no key.
 */
const forceGoogleMaps = import.meta.env.VITE_GOOGLE_MAPS_FORCE === "1"

/*
 * The demo build passes the GOOGLE_MAPS_API_KEY and GOOGLE_MAPS_MAP_ID secrets.
 * An unset secret arrives as an empty string: without a key the maps use the
 * placeholder adapter, and without a Map ID they use Google's DEMO_MAP_ID so
 * advanced markers still work.
 */
const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || undefined
const googleMapsMapId = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || DEMO_MAP_ID

// The showcase switches between English and Dhivehi, so it loads Onu's Dhivehi lines up front.
load(dv, { locale: "dv" })

/**
 * The toolbar's locale drives the shared `@javaabu/i18n` translator, which Onu reads. `lang` and
 * `dir` go on `<html>` (what `syncDocument()` does), with the toolbar's direction override.
 */
function useSyncLocale(locale: "en" | "dv", dir: "ltr" | "rtl" | undefined) {
  React.useLayoutEffect(() => {
    translator.setLocale(locale)
    document.documentElement.lang = locale
    document.documentElement.dir = dir ?? translator.getDirection()
  }, [locale, dir])
}

function Providers({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings()
  const dir = settings.dir === "auto" ? undefined : settings.dir
  useSyncLocale(settings.locale, dir)
  return (
    <OnuProvider
      dir={dir}
      density={settings.density}
      labelLayout={settings.labelLayout}
      linkComponent={RouterLink}
      maps={{
        googleMapsApiKey,
        mapId: googleMapsMapId,
      }}
    >
      <TooltipProvider>
        {forceGoogleMaps ? <MapProvider adapter={googleMapsAdapter}>{children}</MapProvider> : children}
      </TooltipProvider>
      <Toaster />
    </OnuProvider>
  )
}

/** Preserve bookmarks to sections of the former combined button demo. */
function LegacyButtons() {
  const { hash, search } = useLocation()
  const page = hash === "#link-buttons" ? "link-button" : hash === "#button-groups" ? "button-group" : "button"
  return <Navigate replace to={{ pathname: `/components/general/${page}`, search, hash }} />
}

export default function App() {
  return (
    <SettingsProvider>
      <Providers>
        <HashRouter>
          <SearchProvider>
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/components" element={<SectionIndex section={componentsSection} />} />
              <Route path="/pages" element={<SectionIndex section={pagesSection} />} />
              <Route path="/components/form-scaffolding/button" element={<LegacyButtons />} />
              <Route path="/components/*" element={<EntryView entries={demos} />} />
              <Route path="/pages/:category" element={<BlocksPage />} />
              <Route path="/pages/*" element={<EntryView entries={pages} />} />
              <Route path="/e2e/:name" element={<HarnessRoute />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SearchProvider>
        </HashRouter>
      </Providers>
    </SettingsProvider>
  )
}
