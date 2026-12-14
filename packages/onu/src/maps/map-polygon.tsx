"use client"

import { withFormField, type InputFieldProps } from "../components/form/with-form-field"
import type * as React from "react"

import { useFormFieldControl } from "../components/form/form-field"
import { ShapeEditor, useShapesValue, type ShapeEditorClassNames } from "./_shape-editor"
import { formatArea, polygonArea, polygonsToShapes, shapesToPolygons, type PolygonCollection } from "./geo"
import { EnsureMapProvider } from "./map-provider"
import type { DrawShape, LatLng, MapTone } from "./types"
import { registerEnglish } from "../i18n/english"
import { map as en_map } from "../locales/en/map"
import { useControllableState } from "../hooks/use-controllable-state"
import { useI18n } from "../i18n/use-i18n"

registerEnglish({ map: en_map })

export interface MapPolygonProps extends InputFieldProps {
  /** GeoJSON FeatureCollection of Polygons. `null` when empty. */
  value?: PolygonCollection | null
  defaultValue?: PolygonCollection | null
  onValueChange?: (value: PolygonCollection | null) => void
  /** Submits the GeoJSON as a JSON string. */
  name?: string
  id?: string
  disabled?: boolean
  required?: boolean
  /** Allow several polygons. Default `true`. */
  multiple?: boolean
  tone?: MapTone
  /** Accessible name of the map. */
  label?: string
  center?: LatLng
  zoom?: number
  className?: string
  classNames?: ShapeEditorClassNames
  ref?: React.Ref<HTMLDivElement>
}

function toPolygons(shapes: DrawShape[], previous: PolygonCollection | null) {
  const collection = shapesToPolygons(shapes, previous)
  return collection.features.length ? collection : null
}

function MapPolygonInner(props: MapPolygonProps) {
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    multiple = true,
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
  const [value, setValue] = useControllableState<PolygonCollection | null>(valueProp, defaultValue, onValueChange)
  const [shapes, setShapes] = useShapesValue(value, setValue, polygonsToShapes, toPolygons)
  const totalArea = shapes.reduce((sum, s) => sum + polygonArea(s.path), 0)

  return (
    <>
      <ShapeEditor
        ref={ref}
        kind="polygon"
        shapes={shapes}
        onShapesChange={setShapes}
        multiple={multiple}
        disabled={!!control.disabled}
        tone={tone}
        label={label ?? t("map.polygonLabel")}
        center={center}
        zoom={zoom}
        minPoints={3}
        measure={(s) => formatArea(polygonArea(s.path), t, locale.numberLocale)}
        total={t("map.totalArea", { area: formatArea(totalArea, t, locale.numberLocale) })}
        itemLabel={(i) => t("map.polygonName", { index: i + 1 })}
        className={className}
        classNames={classNames}
      />
      {control.name ? (
        <input type="hidden" id={props.id} name={control.name} value={value ? JSON.stringify(value) : ""} />
      ) : null}
    </>
  )
}

/**
 * Draw and edit polygons (zones, plots, service areas). The value is a GeoJSON
 * FeatureCollection; areas are measured with turf. Every point can also be
 * added, removed and reviewed with the keyboard.
 */
export const MapPolygon = /* @__PURE__ */ withFormField(MapPolygonControl, { preserveLabel: true })

function MapPolygonControl(props: MapPolygonProps) {
  return (
    <EnsureMapProvider>
      <MapPolygonInner {...props} />
    </EnsureMapProvider>
  )
}
