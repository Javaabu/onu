"use client"

import { withFormField, type InputFieldProps } from "../components/form/with-form-field"
import type * as React from "react"

import { useFormFieldControl } from "../components/form/form-field"
import { ShapeEditor, useShapesValue, type ShapeEditorClassNames } from "./_shape-editor"
import {
  formatDistance,
  lineStringToPath,
  pathLength,
  pathToLineString,
  type GeoJsonFeature,
  type GeoJsonLineString,
} from "./geo"
import { EnsureMapProvider } from "./map-provider"
import type { DrawShape, LatLng, MapTone } from "./types"
import { registerEnglish } from "../i18n/english"
import { map as en_map } from "../locales/en/map"
import { useControllableState } from "../hooks/use-controllable-state"
import { useI18n } from "../i18n/use-i18n"

registerEnglish({ map: en_map })

export type RouteFeature = GeoJsonFeature<GeoJsonLineString>

export interface MapRouteProps extends InputFieldProps {
  /** GeoJSON LineString feature. `null` when no route is drawn. */
  value?: RouteFeature | null
  defaultValue?: RouteFeature | null
  onValueChange?: (value: RouteFeature | null) => void
  /** Called with the route length in metres whenever it changes. */
  onDistanceChange?: (meters: number) => void
  /** Submits the GeoJSON as a JSON string. */
  name?: string
  id?: string
  disabled?: boolean
  required?: boolean
  tone?: MapTone
  label?: string
  center?: LatLng
  zoom?: number
  className?: string
  classNames?: ShapeEditorClassNames
  ref?: React.Ref<HTMLDivElement>
}

const ROUTE_ID = "route"

function toShapes(value: RouteFeature | null): DrawShape[] {
  const path = lineStringToPath(value)
  return path.length ? [{ id: value?.id !== undefined ? String(value.id) : ROUTE_ID, path }] : []
}

function MapRouteInner(props: MapRouteProps) {
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    onDistanceChange,
    tone,
    label,
    center,
    zoom,
    className,
    classNames,
    ref,
  } = props
  const { t, locale } = useI18n()
  const control = useFormFieldControl({ name: props.name, disabled: props.disabled, required: props.required })
  const [value, setValue] = useControllableState<RouteFeature | null>(valueProp, defaultValue, (v) => {
    onValueChange?.(v)
    onDistanceChange?.(pathLength(lineStringToPath(v)))
  })
  const fromShapes = (shapes: DrawShape[], previous: RouteFeature | null): RouteFeature | null => {
    const shape = shapes[0]
    const feature = shape ? pathToLineString(shape.path) : null
    if (!feature) return null
    return { ...feature, id: shape!.id, properties: previous?.properties ?? {} }
  }
  const [shapes, setShapes] = useShapesValue(value, setValue, toShapes, fromShapes)

  return (
    <>
      <ShapeEditor
        ref={ref}
        kind="linestring"
        shapes={shapes}
        onShapesChange={setShapes}
        multiple={false}
        disabled={!!control.disabled}
        tone={tone}
        label={label ?? t("map.routeLabel")}
        center={center}
        zoom={zoom}
        minPoints={2}
        measure={(s) => t("map.distance", { distance: formatDistance(pathLength(s.path), t, locale.numberLocale) })}
        itemLabel={() => t("map.route")}
        className={className}
        classNames={classNames}
      />
      {control.name ? (
        <input type="hidden" id={props.id} name={control.name} value={value ? JSON.stringify(value) : ""} />
      ) : null}
    </>
  )
}

/** Draw a route as a line (patrol path, ferry line, delivery route). Its length is measured with turf. */
export const MapRoute = /* @__PURE__ */ withFormField(MapRouteControl, { preserveLabel: true })

function MapRouteControl(props: MapRouteProps) {
  return (
    <EnsureMapProvider>
      <MapRouteInner {...props} />
    </EnsureMapProvider>
  )
}
