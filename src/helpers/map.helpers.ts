import maplibregl, { Map } from 'maplibre-gl'
import { MaplibreMeasureControl } from '@watergis/maplibre-gl-terradraw'
import '@watergis/maplibre-gl-terradraw/dist/maplibre-gl-terradraw.css'

import { ref, Ref } from 'vue'
import type { InitMapOptions, UrbanLayer } from '@/types'
import {
  floodZone,
  isDrawerOpen,
  isMenuOpen,
  isFilterOpen,
  soilQuality,
  roofing,
  BLUE_COLOR,
  GREEN_COLOR,
  RED_COLOR,
  GREEN25_COLOR,
  floorsNumber,
  chuttableStatus,
  currentParcelleId,
  minZoom,
  maxZoom
} from '@/stores'
import { fetchChuttableStatus } from '@/api/chuttable.api'

let mapInstance: Map | null = null
let hoveredFeatureId: Ref<string | number | null> | null = ref<null>
export const selectedFeatureId = ref<number | null>(null)

let measureControlInstance: MaplibreMeasureControl | null = null

export function initMap({
  container,
  maps,
  currentStyle,
  batiLayerUrl,
  onLoaded,
}: InitMapOptions): Map {
  const styleObj = maps.find((s) => s.id === currentStyle)
  if (!styleObj) throw new Error('Invalid style ID')

  const map = new maplibregl.Map({
    container,
    style: {
      version: 8,
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      sources: {},
      layers: [],
    },
    center: [5.4, 43.3],
    zoom: 13,
    maxZoom: maxZoom,
    minZoom: minZoom,
    maxBounds: [
      [5.11, 43.17],
      [5.55, 43.45],
    ],
  })

  setMapInstance(map);
  setMeasureStyles();

  // Attach after style load: create control once per style load
  map.on('load', () => {
    addBatiLayer(map, batiLayerUrl)
    addGroundLineLayer(map, batiLayerUrl)
    ensureMeasureControlAttached()
    onLoaded?.(map)
  });
  setTimeout(() => {
                    document
                        .querySelector(".maplibregl-terradraw-measure-add-linestring-button")
                        ?.setAttribute("title", "Dessiner une ligne");

                    document
                        .querySelector(".maplibregl-terradraw-measure-add-polygon-button")
                        ?.setAttribute("title", "Dessiner une polygone");

                    document
                        .querySelector(".maplibregl-terradraw-measure-add-circle-button")
                        ?.setAttribute("title", "Dessiner un cercle");

                    document
                        .querySelector(".maplibregl-terradraw-measure-delete-button")
                        ?.setAttribute("title", "Supprimer");

                }, 500);

  mapInstance = map;
  return map;
}

export function setMapInstance(map: Map) {
  mapInstance = map
}

/**
 * Attach the same measure control instance to the current map without recreating it.
 */
export function ensureMeasureControlAttached() {
  if (!mapInstance) {
    return null
  }
  measureControlInstance = new MaplibreMeasureControl({
    modes: ['linestring', 'polygon', 'delete'],
    open: true,
  })
  mapInstance.addControl(measureControlInstance, 'top-right')

  return measureControlInstance
}

/**
 * Function that sets the styling for draw/measure shapes in MapLibre
 */
export function setMeasureStyles() {
  const layerIDs = [
    'td-measure-linestring',
    'td-measure-polygon',
    'td-measure-polygon-outline',
    'td-measure-line-label', 
    'td-measure-polygon-label', 
  ]

  let allLayersExist = true
  if (!mapInstance) return

  layerIDs.forEach((id) => {
    if (mapInstance?.getLayer(id)) {
      if (id.includes('linestring') || id.includes('outline')) {
        mapInstance?.setPaintProperty(id, 'line-color', BLUE_COLOR)
        mapInstance?.setPaintProperty(id, 'line-width', 3)
      }
      // polygon fill
      else if (id.includes('polygon') && !id.includes('label')) {
        mapInstance?.setPaintProperty(id, 'fill-color', BLUE_COLOR)
        mapInstance?.setPaintProperty(id, 'fill-opacity', 0.15)
      }
      // Target the line label (Distance)
      else if (id === 'td-measure-line-label') {
        mapInstance?.setPaintProperty(id, 'text-color', BLUE_COLOR)
        mapInstance?.setPaintProperty(id, 'text-halo-color', '#ffffff')
        mapInstance?.setPaintProperty(id, 'text-halo-width', 1.5)
      }
      // Target the polygon label (Area)
      else if (id === 'td-measure-polygon-label') {
        mapInstance?.setPaintProperty(id, 'text-color', BLUE_COLOR)
        mapInstance?.setPaintProperty(id, 'text-halo-color', '#ffffff')
        mapInstance?.setPaintProperty(id, 'text-halo-width', 1.5)
      }
    } else {
      allLayersExist = false
    }
  })

  // Use allLayersExist to wait until ALL layers are ready
  if (!allLayersExist) {
    setTimeout(setMeasureStyles, 200)
  }
}

export function addBatiLayer(map: Map, batiLayerUrl: string) {
  if (!map.style || !map.isStyleLoaded?.()) {
    map.once('styledata', () => {
      setTimeout(() => addBatiLayer(map, batiLayerUrl), 50)
    })
    return
  }

  if (!map.getSource('bati_marseille_layer')) {
    map.addSource('bati_marseille_layer', {
      type: 'vector',
      tiles: [batiLayerUrl],
      minzoom: minZoom,
      maxzoom: maxZoom,
      promoteId: 'id'
    })
  }

  if (!map.getLayer('batiments-fill')) {
    map.addLayer({
      id: 'batiments-fill',
      type: 'fill',
      source: 'bati_marseille_layer',
      'source-layer': 'bati_marseille_layer',
      paint: {
        'fill-color': [
          'case',
          ['boolean', ['feature-state', 'selected'], false], RED_COLOR,
          ['boolean', ['feature-state', 'hover'], false], GREEN_COLOR,
          GREEN25_COLOR
        ],
        'fill-opacity': [
          'case',
          ['boolean', ['feature-state', 'selected'], false], 0.8,       
          ['boolean', ['feature-state', 'hover'], false], 0.6,          
          0.4                                                           
        ]
      },
    })
  }

  if (!map.getLayer('batiments-line')) {
    map.addLayer({
      id: 'batiments-line',
      type: 'line',
      source: 'bati_marseille_layer',
      'source-layer': 'bati_marseille_layer',
      paint: {
        'line-color': GREEN25_COLOR,
        'line-width': 2,
      },
    })
  }

  map.moveLayer('batiments-fill')
  handleHoverEvent(map)
}

/**
 * Reorganizes the layer order on the map according to the defined hierarchy.
 * 1. Terradraw / Measurement at the top
 * 2. Buildings next
 * 3. Other layers below
 */
export function enforceLayerOrder(map: Map) {
  if (!map) return

  const layers = map.getStyle().layers
  if (!layers) return
  const terradrawLayers = layers
    .filter((l) => l.id.includes('gl-draw') || l.id.includes('td-measure'))
    .map((l) => l.id)
  const batiLayers = ['batiments-fill', 'batiments-line']
  const groundGrip = ['ground-grip-fill', 'ground-line']
  const otherLayers = layers
    .filter((l) => !terradrawLayers.includes(l.id) && !batiLayers.includes(l.id))
    .map((l) => l.id)
  try {
    otherLayers.forEach((id) => {
      map.moveLayer(id, batiLayers[0])
    })
    batiLayers.forEach((id) => {
      if (map.getLayer(id)) {
        map.moveLayer(id)
      }
    })
    groundGrip.forEach((id) => {
      if (map.getLayer(id)) {
        map.moveLayer(id)
      }
    })
    terradrawLayers.forEach((id) => {
      if (map.getLayer(id)) {
        map.moveLayer(id)
      }
    })
  } catch (err) {
    //ignore
  }
}

export function addGroundLineLayer(map: Map, batiLayerUrl: string) {
  if (!map) return

  if (!map.getSource('ground_grip_layer')) {
    map.addSource('ground_grip_layer', {
      type: 'vector',
      tiles: [batiLayerUrl],
      minzoom: minZoom,
      maxzoom: maxZoom,
    })

    map.addLayer({
      id: 'ground-line',
      type: 'line',
      source: 'ground_grip_layer',
      'source-layer': 'ground_grip_layer',
      paint: {
        'line-color': '#FFC107',
        'line-width': 2,
      },
    })

    map.addLayer({
      id: 'ground-grip-fill',
      type: 'fill',
      source: 'ground_grip_layer',
      'source-layer': 'ground_grip_layer',
      paint: {
        'fill-color': [
          'case',
          ['boolean', ['feature-state', 'hover'], false],
          '#8a0623ff',
          'rgba(204, 158, 6, 1)',
        ],
        'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.6, 0.4],
      },
    })
  }
}

export function handleHoverEvent(map: maplibregl.Map) {
  try {
    map.off('mouseleave', 'batiments-fill')
    map.off('mousemove', 'batiments-fill')
    map.off('click', 'batiments-fill')
  } catch {
    // ignore
  }

  map.on('mousemove', 'batiments-fill', (e) => {


    if (!e.features?.length) return
    const feature = e.features[0]
    const fid =
      feature.id ?? feature.properties?.id ?? feature.properties?.fid ?? feature.properties?.pk
    if (fid == null) return

    if (hoveredFeatureId.value != null && hoveredFeatureId.value !== fid) {
      map.setFeatureState(
        {
          source: 'bati_marseille_layer',
          sourceLayer: 'bati_marseille_layer',
          id: hoveredFeatureId.value,
        },
        { hover: false },
      )
    }

    hoveredFeatureId.value = fid
    map.setFeatureState(
      {
        source: 'bati_marseille_layer',
        sourceLayer: 'bati_marseille_layer',
        id: fid,
      },
      { hover: true },
    )

    map.getCanvas().style.cursor = 'pointer'
  })

  map.on('mouseleave', 'batiments-fill', () => {
    if (hoveredFeatureId.value != null) {
      map.setFeatureState(
        {
          source: 'bati_marseille_layer',
          sourceLayer: 'bati_marseille_layer',
          id: hoveredFeatureId.value,
        },
        { hover: false },
      )
    }
    hoveredFeatureId.value = null
    map.getCanvas().style.cursor = ''
  })

  map.on('click', 'batiments-fill', (e) => {
    const feature = e.features?.[0]
    if (!feature) return

    const fid =
      feature.id ?? feature.properties?.id ?? feature.properties?.fid ?? feature.properties?.pk
    if (fid == null) return

    if (selectedFeatureId.value === fid) {
      map.setFeatureState(
        {
          source: 'bati_marseille_layer',
          sourceLayer: 'bati_marseille_layer',
          id: fid,
        },
        { selected: true },
      )
      selectedFeatureId.value = null
      return
    }

    if (selectedFeatureId.value != null && selectedFeatureId.value !== fid) {
      map.setFeatureState(
        {
          source: 'bati_marseille_layer',
          sourceLayer: 'bati_marseille_layer',
          id: selectedFeatureId.value,
        },
        { selected: false },
      )
    }

    selectedFeatureId.value = fid
    map.setFeatureState(
      {
        source: 'bati_marseille_layer',
        sourceLayer: 'bati_marseille_layer',
        id: fid,
      },
      { selected: false },
    )

    const properties = feature.properties
    soilQuality.value = properties['argiles_alea'] ?? 'Inconnu'
    floodZone.value = properties['zone_inondable'] ? 'Oui' : 'Non'
    roofing.value = properties['ffo_bat_mat_toit_txt'] ?? 'Inconnu'
    floorsNumber.value = properties['ffo_bat_nb_niveau'] ?? 'Inconnu'
    showDrawerAndHideFilters()
  })

}

function showDrawerAndHideFilters() {
  isDrawerOpen.value = true
  isMenuOpen.value = false
  isFilterOpen.value = false
}

export async function showUrbanLayers(map: Map, layer: UrbanLayer) {
  if (layer.visible) {
    if (!map.getSource(layer.sourceName)) {
      map.addSource(layer.sourceName, layer.source)
    }

    if (!map.getLayer(layer.layerName)) {
      map.addLayer({
        id: layer.layerName,
        type: layer.layerType as any,
        source: layer.sourceName,
        layout: { visibility: 'visible' },
        paint: layer.paint as any,
      })
    } else {
      map.setLayoutProperty(layer.layerName, 'visibility', 'visible')
      map.moveLayer(layer.layerName)
    }
  } else {
    if (map.getLayer(layer.layerName)) {
      map.setLayoutProperty(layer.layerName, 'visibility', 'none')
    }
  }
  enforceLayerOrder(map)
}

export function toggleGroundQualityLayer(map: Map | null, show: boolean) {
  if (!map) return
  const layers = ['ground-grip-fill', 'ground-line']
  layers.forEach((layerId) => {
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', show ? 'visible' : 'none')
    }
  })
}

export function toggleAllLayer(map: Map | null, show: boolean) {
  if (!map) return
  const layers = ['batiments-fill', 'batiments-line']
  layers.forEach((layerId) => {
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', show ? 'visible' : 'none')
    }
  })
}

export function toggleFloodZoneColor(map: Map | null, highlightFloodZone: boolean) {
  if (!map || !map.getLayer('batiments-fill')) return

  map.setPaintProperty('batiments-fill', 'fill-color', [
    'case',
    ['boolean', ['feature-state', 'hover'], false],
    '#FFC107', 
    highlightFloodZone
      ? ['==', ['get', 'zone_inondable'], true]
      : ['==', ['get', 'zone_inondable'], false],
    '#FF0000', 
    RED_COLOR, 
  ])
}

export function toggleFilteredLayer(
  map: Map | null,
  showFloodZoneYes: boolean,
  showFloodZoneNo: boolean,
  showArgileFort: boolean,
  showArgileMoyen: boolean,
) {
  if (!map) return

  const filter: any[] = ['all']

  // flood zone
  if (showFloodZoneYes && !showFloodZoneNo) {
    filter.push(['==', ['get', 'zone_inondable'], true])
  } else if (!showFloodZoneYes && showFloodZoneNo) {
    filter.push(['==', ['get', 'zone_inondable'], false])
  } else if (!showFloodZoneYes && !showFloodZoneNo) {
    filter.push(['==', ['get', 'zone_inondable'], '___none___'])
  }

  // argile
  if (showArgileFort && !showArgileMoyen) {
    filter.push(['==', ['get', 'argiles_alea'], 'Fort'])
  } else if (!showArgileFort && showArgileMoyen) {
    filter.push(['==', ['get', 'argiles_alea'], 'Moyen'])
  } else if (!showArgileFort && !showArgileMoyen) {
    filter.push(['==', ['get', 'argiles_alea'], '___none___'])
  }

  // apply same filter to both fill and line
  ;['batiments-fill', 'batiments-line'].forEach((layerId) => {
    if (map.getLayer(layerId)) {
      map.setFilter(layerId, filter)
    }
  })
}
