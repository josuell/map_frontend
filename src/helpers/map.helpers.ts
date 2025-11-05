import maplibregl, { Map } from "maplibre-gl";
import { MaplibreMeasureControl } from '@watergis/maplibre-gl-terradraw';
import '@watergis/maplibre-gl-terradraw/dist/maplibre-gl-terradraw.css';

import {onBeforeUnmount, ref, Ref} from 'vue'
import type {Filters, InitMapOptions, UrbanLayer} from '@/types'
import { floodZone, isDrawerOpen, soilQuality, BLUE_COLOR } from '@/stores'

let hoveredFeatureId: Ref<string | number | null> | null = ref<null>
let mapInstance: Map | null = null

let measureControlInstance: MaplibreMeasureControl | null = null;
let measureAttachedMap: Map | null = null;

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
      version:8,
      glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
      sources:{
    },
    layers: []
  },
    center: [5.4, 43.3],
    zoom: 13,
    maxZoom: 19,
    minZoom: 8,
    maxBounds: [
      [5.11, 43.17],
      [5.55, 43.45],
    ],
  });

  setMapInstance(map);
  ensureMeasureControlAttached();

  // ATTACH after style load: create control once per style load
  map.on('load', () => {
    addBatiLayer(map, batiLayerUrl)
    onLoaded?.(map)
  })

  mapInstance = map;
  return map;
}

export function setMapInstance(map: Map) {
  mapInstance = map;
}

/**
 * Attache la même instance à la map courante sans la recréer.
 */
export function ensureMeasureControlAttached(options: any = {}) {
  if (!mapInstance) {
    console.warn('[map.helpers] ensureMeasureControlAttached: no mapInstance');
    return null;
  }
  measureControlInstance = new MaplibreMeasureControl({
    modes: ["linestring", "polygon", "delete"],
    open: true,
    ...options,
  } as any);
  mapInstance.addControl(measureControlInstance, "top-right");

  return measureControlInstance;
}

/**
 * Fonction qui permets de toujours placer des mesures au plus haut des couches
 * */
export function moveDrawLayersToTop() {
  if(mapInstance===null)return;
  mapInstance?.getStyle().layers.forEach((layer) => {
    if (layer.id.includes("gl-draw") || layer.id.includes("td-measure")) {
      mapInstance?.moveLayer(layer.id);
    }
  });
}

/**

 * fonction qui change le style des formes dans maplibre

 * */

export function setMeasureStyles() {

  const layerIDs = [
    'td-measure-linestring',
    'td-measure-polygon',
    'td-measure-polygon-outline',
    'td-measure-line-label',    // Label Ligne
    'td-measure-polygon-label', // Label Polygone (Surface)
  ];

  let allLayersExist = true;
  if(!mapInstance)return;

  layerIDs.forEach(id => {
    if (mapInstance?.getLayer(id)) {
      if (id.includes('linestring') || id.includes('outline')) {
        mapInstance?.setPaintProperty(id, 'line-color', BLUE_COLOR);
        mapInstance?.setPaintProperty(id, 'line-width', 3);
      }
      //remplissage du polgon
      else if (id.includes('polygon') && !id.includes('label')) {
        mapInstance?.setPaintProperty(id, 'fill-color', BLUE_COLOR);
        mapInstance?.setPaintProperty(id, 'fill-opacity', 0.15);
      }
      // Ciblage du label de ligne (Distance)
      else if (id === 'td-measure-line-label') {
        mapInstance?.setPaintProperty(id, 'text-color', BLUE_COLOR);
        mapInstance?.setPaintProperty(id, 'text-halo-color', '#ffffff');
        mapInstance?.setPaintProperty(id, 'text-halo-width', 1.5);
      }
      //  Ciblage du label de polygone (Surface)
      else if (id === 'td-measure-polygon-label') {
        mapInstance?.setPaintProperty(id, 'text-color', BLUE_COLOR);
        mapInstance?.setPaintProperty(id, 'text-halo-color', '#ffffff');
        mapInstance?.setPaintProperty(id, 'text-halo-width', 1.5);
      }
    } else {
      allLayersExist = false;
    }
  });

  // Utilise allLayersExist pour attendre que TOUTES les couches soient prêtes
  if (!allLayersExist) {
    setTimeout(setMeasureStyles, 200);
  }
}

export function addBatiLayer(map: Map, batiLayerUrl: string) {
  // make sure style is loaded before adding sources/layers
  if (!map.style || !map.isStyleLoaded?.()) {
    // if style not loaded yet, listen once and retry
    map.once('styledata', () => {
      // slight delay to ensure style internals ready
      setTimeout(() => addBatiLayer(map, batiLayerUrl), 50)
    })
    return
  }

  // add source if missing
  if (!map.getSource('bati_marseille_layer')) {
    map.addSource('bati_marseille_layer', {
      type: 'vector',
      tiles: [batiLayerUrl],
      minzoom: 8,
      maxzoom: 18,
    })
  }

  // Fill layer
  if (!map.getLayer('batiments-fill')) {
    map.addLayer({
      id: 'batiments-fill',
      type: 'fill',
      source: 'bati_marseille_layer',
      'source-layer': 'bati_marseille_layer',
      paint: {
        'fill-color': ['case', ['boolean', ['feature-state', 'hover'], false], '#FFC107', '#088'],
        'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.6, 0.4],
      },
    })
  }

  // Line layer
  if (!map.getLayer('batiments-line')) {
    map.addLayer({
      id: 'batiments-line',
      type: 'line',
      source: 'bati_marseille_layer',
      'source-layer': 'bati_marseille_layer',
      paint: {
        'line-color': '#088',
        'line-width': 2,
      },
    })
  }

  // Rebind hover safely
  handleHoverEvent(map)
}

export function addGroundLineLayer(map: Map, batiLayerUrl: string) {
  if (!map) return

  if (!map.getSource('ground_grip_layer')) {
    map.addSource('ground_grip_layer', {
      type: 'vector',
      tiles: [batiLayerUrl],
      minzoom: 0,
      maxzoom: 18,
    })

    map.addLayer({
      id: 'ground-line',
      type: 'line',
      source: 'ground_grip_layer',
      'source-layer': 'ground_grip_layer',
      paint: {
        'line-color': '#088',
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

export function handleHoverEvent(map: Map) {
  try {
    map.off('mousemove', 'batiments-fill')
    map.off('mouseleave', 'batiments-fill')
  } catch {
    // ignore
  }

  map.on('mousemove', 'batiments-fill', (e) => {
    if (!e.features?.length) return
    const feature = e.features[0]
    const fid =
      feature.id ?? feature.properties?.id ?? feature.properties?.fid ?? feature.properties?.pk
    if (fid == null) return

    if (hoveredFeatureId?.value != null && hoveredFeatureId.value !== fid) {
      map.setFeatureState(
        {
          source: 'bati_marseille_layer',
          sourceLayer: 'bati_marseille_layer',
          id: hoveredFeatureId.value,
        },
        { hover: false },
      )
    }

    hoveredFeatureId!.value = fid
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
    if (hoveredFeatureId?.value != null) {
      map.setFeatureState(
        {
          source: 'bati_marseille_layer',
          sourceLayer: 'bati_marseille_layer',
          id: hoveredFeatureId.value,
        },
        { hover: false },
      )
    }
    hoveredFeatureId!.value = null
    map.getCanvas().style.cursor = ''
  })

  map.on('click', 'batiments-fill', (e: MouseEvent & { features?: any[] }) => {
    const feature = e.features?.[0]
    if (!feature) return

    const properties = feature.properties
    isDrawerOpen.value = true // reactive drawer toggle
    soilQuality.value = properties['argiles_alea'] ?? 'Inconnu'
    floodZone.value = properties['zone_inondable'] ? 'Oui' : 'Non'
  })
}

export async function showUrbanLayers(map: Map, layer: UrbanLayer) {
  if (layer.visible) {
    if (!map.getSource(layer.sourceName)) {
      map.addSource(layer.sourceName, layer.source);
    }

    if (!map.getLayer(layer.layerName)) {
      map.addLayer({
        id: layer.layerName,
        type: layer.layerType as any,
        source: layer.sourceName,
        layout: { visibility: 'visible' },
        paint: layer.paint as any,
      });
      moveDrawLayersToTop();
    } else {
      map.setLayoutProperty(layer.layerName, 'visibility', 'visible')
      map.moveLayer(layer.layerName)
    }
  } else {
    if (map.getLayer(layer.layerName)) {
      map.setLayoutProperty(layer.layerName, 'visibility', 'none')
    }
  }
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
