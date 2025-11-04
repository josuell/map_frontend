import maplibregl, { Map } from "maplibre-gl";
import { MaplibreMeasureControl, FeatureCollection } from '@watergis/maplibre-gl-terradraw';
import '@watergis/maplibre-gl-terradraw/dist/maplibre-gl-terradraw.css';

import {onBeforeUnmount, ref, Ref} from 'vue'
import type {Filters, InitMapOptions, UrbanLayer} from '@/types'
import { floodZone, isDrawerOpen, soilQuality } from '@/stores'

let hoveredFeatureId: Ref<string | number | null> | null = ref<null>
let mapInstance: Map | null = null
const BLUE_COLOR = '#007bff';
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
    style: styleObj.source,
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

  // ATTACH after style load: create control once per style load
  map.on('load', () => {
    console.log("Map instance loaded");
    try { ensureMeasureControlAttached(); } catch (e) { console.warn("ensure attach failed:", e); }
    console.log('Map loaded with style:', map)
    console.log('Map loaded with style:', batiLayerUrl)
    addBatiLayer(map, batiLayerUrl)
    onLoaded?.(map)
  })

  mapInstance = map;
  return map;
}

export function setMapInstance(map: Map) {
  mapInstance = map;
}

/** retourne l'instance (peut etre null) */
export function getMeasureControlInstance(): MaplibreMeasureControl | null {
  return measureControlInstance;
}

/**
 * Crée l'instance si elle n'existe pas (mais NE L'ATTACHE PAS automatiquement).
 * Utile pour garantir "singleton" même si le module est importé ailleurs.
 */
function createMeasureControlSingleton() {
  if (measureControlInstance) return measureControlInstance;

  measureControlInstance = new MaplibreMeasureControl({
    modes: ["linestring", "polygon", "delete"],
    open: true,
    computeElevation: false,
  });
  return measureControlInstance;
}

/**
 * Attache la même instance à la map courante sans la recréer.
 * - Si l'instance est déjà attachée à la même map => no-op.
 * - Si l'instance est attachée à une autre map => on la détache proprement avant de l'attacher.
 */
export function ensureMeasureControlAttached(options: any = {}) {
  console.log("ensureMeasureControlAttached");
  if (!mapInstance) {
    console.warn('[map.helpers] ensureMeasureControlAttached: no mapInstance');
    return null;
  }

  // si déjà attaché à la même map -> rien à faire
  if (measureControlInstance && measureAttachedMap === mapInstance) {
    return measureControlInstance;
  }

  // si une instance existe mais sur une autre map : détacher et recréer
  if (measureControlInstance && measureAttachedMap && measureAttachedMap !== mapInstance) {
    try {
      measureAttachedMap.removeControl(measureControlInstance as any);
    } catch (e) {
      console.error(e);
    }
    measureControlInstance = null;
    measureAttachedMap = null;
  }

  try {
    // créer une NOUVELLE instance pour la map courante (ne pas réutiliser l'ancienne)
    measureControlInstance = new MaplibreMeasureControl({
      modes: ["linestring", "polygon", "delete"],
      open: true,
      ...options,
    } as any);
    console.log(measureControlInstance.getTerraDrawInstance())

    mapInstance.addControl(measureControlInstance as any, "top-right");
    measureAttachedMap = mapInstance;
    console.debug('[map.helpers] measure control attached to mapInstance');
    const terraDrawInstance = measureControlInstance.getTerraDrawInstance();
    if (terraDrawInstance) {
      // Explicitly start the instance if it's not running
      if (!terraDrawInstance.enabled) {
        terraDrawInstance.start();
        console.log('TerraDraw instance started manually.');
      }
    }
  } catch (e) {
    console.error('[map.helpers] ensureMeasureControlAttached error:', e);
    measureControlInstance = null;
    measureAttachedMap = null;
  }

  return measureControlInstance;
}

// Helper function to attach listeners once we have the instance
function attachMeasureListeners(drawInstance: any) {
  if (!drawInstance) return;

  console.log("Attaching TerraDraw event listeners...");

  drawInstance.on('change', () => {
    const allFeatures = drawInstance.getSnapshot();
    console.log('Current drawn features:', allFeatures);
  });

  drawInstance.on('finish', (feature: any) => {
    console.log('Finished drawing feature properties:', feature.properties);
  });
}

/** detach sans détruire l'instance (utile avant setStyle si besoin) */
export function detachMeasureControlIfAttached() {
  try {
    if (measureControlInstance && measureAttachedMap) {
      try { measureAttachedMap.removeControl(measureControlInstance as any); } catch(e) {
        console.log("error from detache",e) }
    }
  } catch (e) {
    console.warn('[map.helpers] detachMeasureControlIfAttached error:', e);
  } finally {
    // important : nettoyer la référence pour forcer la recréation après setStyle
    measureControlInstance = null;
    measureAttachedMap = null;
  }
}

/** récupère les features si draw prêt, sinon null */
export function tryGetDrawnFeatures() {
  if (!measureControlInstance) return null;
  const mcAny = measureControlInstance as any;
  console.log(mcAny);
  console.log(mcAny.draw);
  if (!mcAny.draw || typeof mcAny.draw.getAll !== "function") return null;
  try {
    return mcAny.draw.getAll();
  } catch {
    return null;
  }
}


/**
 * Restaurer les features de Terradraw — NE PAS UTILISER l'instance MC passée précédemment,
 * récupérer l'instance active via getMeasureControlInstance() à chaque tentative.
 */

export async function restoreTerradrawFeatures(features: FeatureCollection | null): Promise<boolean> {
  if (!features || features.features?.length === 0) {
    console.log('No features to restore.');
    return true;
  }

  const mcAfter = getMeasureControlInstance();
  if (!mcAfter) {
    console.error('Measure control not found for restoration.');
    return false;
  }

  const drawInstance = mcAfter.getTerraDrawInstance();
  if (!drawInstance) {
    console.error('TerraDraw instance not available for restoration.');
    return false;
  }

  try {
    if (typeof drawInstance.addFeatures === 'function') {
      drawInstance.addFeatures(features);
      console.log(`✅ Restauré ${features.length} tracés via addFeatures().`);

      // 👇 Ajouter ceci pour recalculer les mesures et forcer la mise à jour visuelle
      if (typeof (mcAfter as any).updateMeasurements === 'function') {
        (mcAfter as any).updateMeasurements();
        console.log('🔁 Mesures recalculées via updateMeasurements()');
      } else {
        // fallback : simuler un “change” sur TerraDraw
        // drawInstance.fire('change');
        console.warn("update not available")
      }

      return true;
    } else {
      console.error('drawInstance does NOT have the addFeatures function.');
      return false;
    }
  } catch (e) {
    console.error('Error restoring features:', e);
    return false;
  }
}


/** attendre que .draw soit initialisé (retourne true si prêt) */
export function waitForMeasureDrawReady(timeout = 5000): Promise<boolean> {
  console.debug('[map.helpers] waitForMeasureDrawReady start timeout=', timeout);
  const start = Date.now();
  return new Promise((resolve) => {
    const check = () => {
      const mc = getMeasureControlInstance();
      const ok = !!(mc && (mc as any).draw && typeof (mc as any).draw.set === 'function');
      console.debug('[map.helpers] waitForMeasureDrawReady check ok=', ok, 'mc=', !!mc);
      if (ok) { resolve(true); return; }
      if (Date.now() - start > timeout) { resolve(false); return; }
      setTimeout(check, 150);
    };
    check();
  });
}



























/**
 * Fonction qui permets de toujours placer des mesures au plus haut des couches
 * */
export function moveDrawLayersToTop() {
  if(mapInstance===null)return;
  mapInstance?.getStyle().layers.forEach((layer) => {
    console.log("LAYER ", layer);

    if (layer.id.includes("gl-draw") || layer.id.includes("td-measure")) {
      console.log("XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX");

      mapInstance?.moveLayer(layer.id);
    }
  });
}
export async function reinitMeasureLayersAndLabels(){
    const mc = getMeasureControlInstance();
    if (!mc) {
      console.warn('⚠️ reinitMeasureLayersAndLabels: no measure control instance');
      return;
    }

    // Vérifiez si mapInstance est défini avant de continuer
    const map = mapInstance; // 👈 Utilisation de l'instance gérée par votre module
    if (!map) {
      console.warn('⚠️ reinitMeasureLayersAndLabels: mapInstance is null');
      return;
    }

    const td = mc.getTerraDrawInstance?.();
    if (!td) {
      console.warn('⚠️ reinitMeasureLayersAndLabels: no TerraDraw instance');
      return;
    }

    try {
    const existingLayers = map.getStyle().layers.map(l => l.id);

    const expectedLayers = [
      'td-measure-linestring',
      'td-measure-line-node',
      'td-measure-polygon',
      'td-measure-polygon-outline',
      'td-measure-symbol'
    ];

    for (const id of expectedLayers) {
      if (!existingLayers.includes(id)) {
        console.warn(`Layer manquant : ${id}, reinitialisation du contrôle...`);
        // 🔁 On détache et rattache le contrôle
        detachMeasureControlIfAttached();
        ensureMeasureControlAttached();
        await new Promise(r => setTimeout(r, 500));
        break;
      }
    }

    // 🧮 Forcer recalcul des mesures
    if (typeof (mc as any).updateMeasurements === 'function') {
      (mc as any).updateMeasurements();
      console.log('✅ Mesures recalculées après reinitMeasureLayersAndLabels');
    } else {
      // td.fire('change');
      console.log('✅ Mesures recalculées via TerraDraw change event');
    }

    // Enfin, appliquer le style
    setMeasureStyles();
    moveDrawLayersToTop();
  } catch (e) {
    console.error('Erreur reinitMeasureLayersAndLabels:', e);
  }
}

/**

 * fonction qui change le style des formes dans maplibre

 * */

export function setMeasureStyles() {
  const layerIDs = [
    'td-measure-linestring',
    'td-measure-polygon',
    'td-measure-polygon-outline',
    'td-measure-line-node'
  ];

  let allLayersExist = true;
  if(!mapInstance)return;
  layerIDs.forEach(id => {
    if (mapInstance?.getLayer(id)) {
      if (id.includes('linestring') || id.includes('outline')) {
        mapInstance?.setPaintProperty(id, 'line-color', BLUE_COLOR);
        mapInstance?.setPaintProperty(id, 'line-width', 3);
      } else if (id.includes('polygon')) {
        mapInstance?.setPaintProperty(id, 'fill-color', BLUE_COLOR);
        mapInstance?.setPaintProperty(id, 'fill-opacity', 0.15);
      } else if (id.includes('node')) {
        mapInstance?.setPaintProperty(id, 'circle-color', '#0056b3');
        mapInstance?.setPaintProperty(id, 'circle-radius', 5);
      }
    } else {
      allLayersExist = false;
    }
  });
  if (!allLayersExist) {
    setTimeout(setMeasureStyles, 200);

  } else {
    /*ignore*/
  }

}

export function addBatiLayer(map: Map, batiLayerUrl: string) {
  // make sure style is loaded before adding sources/layers
  if (!map.style || !map.isStyleLoaded?.()) {
    // if style not loaded yet, listen once and retry
    console.log('[addBatiLayer] style not loaded, will wait for style.load')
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
    }
  } else {
    if (map.getLayer(layer.layerName)) {
      map.setLayoutProperty(layer.layerName, 'visibility', 'none')
    }
  }
}

export function toggleGroundQualityLayer(map: Map | null, show: boolean) {
  console.log('map:', map)
  if (!map) return
  const layers = ['ground-grip-fill', 'ground-line']
  layers.forEach((layerId) => {
    if (map.getLayer(layerId)) {
      console.log('ground-grip-fill:', layerId, 'to', show ? 'visible' : 'none')
      console.log('ground-grip-fill', map.getLayer(layerId))
      map.setLayoutProperty(layerId, 'visibility', show ? 'visible' : 'none')
    }

  })
}

export function toggleAllLayer(map: Map | null, show: boolean) {
  if (!map) return
  const layers = ['batiments-fill', 'batiments-line']
  layers.forEach((layerId) => {
    //console.log('layerId:', layerId)
    //console.log('Before setting layout property', map.getLayer(layerId))
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', show ? 'visible' : 'none')
    }
  })
}
