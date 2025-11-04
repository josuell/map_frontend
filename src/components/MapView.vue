<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  initMap,
  addBatiLayer,
  setMeasureStyles,
  showUrbanLayers as showUrbanLayerHelper,
  moveDrawLayersToTop, addGroundLineLayer, toggleAllLayer,
  toggleGroundQualityLayer,toggleFloodZoneColor
} from '@/helpers'
import {
  ensureMeasureControlAttached,
  tryGetDrawnFeatures,
  waitForMeasureDrawReady,
  getMeasureControlInstance,
  detachMeasureControlIfAttached,
  reinitMeasureLayersAndLabels
} from '@/helpers'
import { MaplibreMeasureControl, FeatureCollection } from '@watergis/maplibre-gl-terradraw'
import '@watergis/maplibre-gl-terradraw/dist/maplibre-gl-terradraw.css'
import { maps } from "@/data";
import { Menu, FilterBox } from "@/components";
import type { UrbanLayer, Filters } from "@/types";
import { Map } from 'maplibre-gl'

const mapContainer = ref<HTMLElement | null>(null)
const currentStyle = ref<string>('osm')
let map: Map | null = null

// On garde ici les couches urbaines actives
const activeUrbanLayers = ref<UrbanLayer[]>([])
let savedDrawingFeatures: any | null = null;

// URL de la couche bâtiment
const batiLayer = import.meta.env.VITE_API_URL + import.meta.env.VITE_BATI_LAYER_URL

onMounted(() => {
  if (!mapContainer.value) return;

  map = initMap({
    container: mapContainer.value,
    maps,
    currentStyle: currentStyle.value,
    batiLayerUrl: batiLayer,
    onLoaded: () => {
      activeUrbanLayers.value.forEach((layer) => {
        if (layer.visible) showUrbanLayerHelper(map!, layer)
      })
      setMeasureStyles()
    },
  })

  setTimeout(() => map?.resize(), 200)
})

/**
 * Change le fond de carte tout en gardant les couches urbaines visibles
 */

// ...existing code...
async function switchMap(id: string) {
  if (!map) return
  const newStyle = maps.find((s) => s.id === id)
  if (!newStyle) return

  // 1) sérialiser les tracés actuels
  const mcBefore = getMeasureControlInstance()
  savedDrawingFeatures = null; // Clear previous save

  if (mcBefore) {
    const drawInstance = mcBefore.getTerraDrawInstance();
    console.log(drawInstance)
    console.log(drawInstance.getSnapshot())
    if (drawInstance) {
      try {
        savedDrawingFeatures = drawInstance.getSnapshot();
        console.log(savedDrawingFeatures)
        console.log('💾 Tracés sauvegardés :', savedDrawingFeatures?.features?.length ?? 0);
      } catch (e) {
        console.warn('Erreur getSnapshot() avant switch:', e);
      }
    }
  }

  // 2) détacher le contrôle pour éviter conflits lors du setStyle
  try {
    detachMeasureControlIfAttached()
  } catch (e) {
    console.warn('detach failed:', e)
  }

  // 3) changer le style
  currentStyle.value = id
  map.setStyle(newStyle.source)

  // 4) une fois le style chargé, ré-appliquer tout dans l'ordre correct
  map.once('styledata', () => {
    ;(async () => {
      // attendre que le style soit réellement chargé
      while (!map!.isStyleLoaded()) {
        await new Promise((r) => requestAnimationFrame(r))
      }

      // 4.1 re-ajouter le bati
      try {
        await addBatiLayer(map!, batiLayer);
        await addGroundLineLayer(map!, batiLayer);
      } catch (e) {
        console.warn('addBatiLayer failed:', e)
      }

      // 4.2 ré-appliquer tes overlays actives
      for (const layer of activeUrbanLayers.value.filter((l) => l.visible)) {
        try {
          await showUrbanLayerHelper(map!, layer)
        } catch (e) {
          console.warn('showUrbanLayerHelper failed:', e)
        }
      }

      // 4.3 ré-attacher le contrôle de mesure
      try {
        ensureMeasureControlAttached()
      } catch (e) {
        console.warn('ensureMeasureControlAttached failed:', e)
      }

      // 4.4 attendre que Terradraw expose son API

      // 4.5 restaurer les traces (la fonction ci-dessous récupère l'instance à chaque tentative)
      const restored = await restoreTerradrawFeatures(savedDrawingFeatures);
      if (!restored) console.warn('Impossible de restaurer les features Terradraw');
      await new Promise(r => setTimeout(r, 400));
      await reinitMeasureLayersAndLabels();
      // 4.6 finaliser l'ordre / styles
      setMeasureStyles()
      moveDrawLayersToTop()
    })().catch((err) => console.error('Erreur restoration switchMap:', err))
  })
}


/**
 * Restaurer les features de Terradraw — NE PAS UTILISER l'instance MC passée précédemment,
 * récupérer l'instance active via getMeasureControlInstance() à chaque tentative.
 */

async function restoreTerradrawFeatures(features: FeatureCollection | null): Promise<boolean> {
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
        drawInstance.fire('change');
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

/**
 * Affichage des couches dans le menu
 */
function showUrbanLayers(layer: UrbanLayer) {
  if (!map) return

  const existing = activeUrbanLayers.value.find((l) => l.layerName === layer.layerName)
  if (existing) {
    existing.visible = layer.visible
  } else {
    activeUrbanLayers.value.push(layer)
  }

  showUrbanLayerHelper(map, layer)
}

onBeforeUnmount(() => {
  map?.remove();
  map = null;
});

function onFilterChangeGroundQuality(filters: Filters) {
  console.log('Ground Quality Filter Changed 1:', filters);
  toggleGroundQualityLayer(map, filters.ground_quality)
}

function onFilterChange(filters: Filters) {
  console.log('Ground Quality Filter Changed 2:', filters);
  toggleAllLayer(map, filters.all)
  toggleGroundQualityLayer(map, filters.ground_quality)
  toggleFloodZoneColor(map, filters.floodZone)
}
</script>

<template>
  <div class="relative w-full h-full">
    <div class="absolute top-[30%] right-4 -translate-y-1/2 z-50 flex flex-col items-end space-y-2">
      <Menu @showUrbanLayers="showUrbanLayers" />
      <FilterBox @filter-change-all-layer="onFilterChange" />
    </div>
    <div ref="mapContainer" class="absolute inset-0 w-full h-full"></div>
    <div
      class="absolute bottom-5 right-5 flex flex-row gap-2.5 bg-white/85 p-2.5 rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] z-20"
    >
      <div
        v-for="map in maps"
        :key="map.id"
        :class="[
          'flex flex-col items-center cursor-pointer w-[90px] rounded-lg overflow-hidden bg-[#f9f9f9] border-2 border-transparent transition-transform duration-200 ease-in-out hover:shadow-[0_2px_6px_rgba(0,0,0,0.3)]',
          currentStyle === map.id ? 'border-[#4a90e2] scale-105' : '',
        ]"
        @click="switchMap(map.id)"
      >
        <img :src="map.thumbnail" alt="" class="w-full h-[60px] object-cover" />
        <span class="text-[12px] text-center py-1 text-black">{{ map.label }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
#map {
  width: 100%;
  height: 100%;
}
</style>
