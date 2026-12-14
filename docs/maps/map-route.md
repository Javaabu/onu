---
title: MapRoute
sidebar_position: 6
---

Draw a route as a line (patrol path, ferry line, delivery route). The value is a GeoJSON `LineString` feature and its length is measured with turf.

```tsx
import { MapRoute } from "@javaabu/onu/maps"

<MapRoute fieldLabel="Patrol route" name="route" onDistanceChange={(m) => setMeters(m)} />
```

Draw with **Draw route** (double-click the last point or press **Done**), edit with **Edit points**, or type points below the map. Points can be moved up and down in the list.

:::info No API key?
Without a Google Maps API key the map renders a labelled **schematic preview** (no tiles, no network) instead of crashing. Everything else, including the text alternative, keeps working. See [MapProvider](./map-provider).
:::

Verified on the real Google Maps JavaScript API (see [MapProvider](./map-provider#verified-against-google-maps-js-api)): terra-draw draws a line by clicking and finishing on the last point.

## Props

Use `fieldLabel` for the visible heading and `label` for the accessible name of the control. Pass `help` and `error` directly. See [field props](../form-scaffolding/form-field).

| Prop                                  | Type                                    | Default        | Description                |
| ------------------------------------- | --------------------------------------- | -------------- | -------------------------- |
| `value` / `defaultValue` / `onValueChange` | `RouteFeature \| null`                  |                | GeoJSON LineString feature |
| `onDistanceChange`                    | `(meters: number) => void`              |                | Length after each change   |
| `name`                                | `string`                                | from FormField | Hidden input with the JSON |
| `tone`, `center`, `zoom`, `label`     |                                         |                | Appearance and map setup; without `center`/`zoom` the map fits the route |
| `disabled`, `required`, `id`          |                                         |                | Wired from `FormField`     |
| `className`, `classNames`             | `{ root, toolbar, map, list, summary }` |                | Overrides                  |

## Accessibility

Same as [MapPolygon](./map-polygon): the point list is a full keyboard alternative, with **Move up / Move down** buttons to reorder points.

| Key                                                 | Action                                          |
| --------------------------------------------------- | ----------------------------------------------- |
| <kbd>Enter</kbd> / <kbd>Space</kbd>                 | Move, remove or add a point                     |
| <kbd>Tab</kbd>                                      | Moves between the map, its markers and controls |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | Pan the map (when the map has focus)            |
| <kbd>+</kbd> / <kbd>-</kbd>                         | Zoom in / out (when the map has focus)          |
| <kbd>Enter</kbd> / <kbd>Space</kbd>                 | Activate a focused marker                       |
