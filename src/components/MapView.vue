<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, type Ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  initMap,
  addBatiLayer,
  setMeasureStyles,
  showUrbanLayers as showUrbanLayerHelper, enforceLayerOrder,
  toggleFilteredLayer

} from '@/helpers'
import { maps } from "@/data"
import { Menu, FilterBox } from "@/components"
import type { UrbanLayer, Filters } from "@/types"
import type { Map, AnyLayer, AnySourceData } from 'maplibre-gl'
import type { MapStyle } from "@/types/maps"
import ChuttableBati from "@/components/DrawerSide/ChuttableBati.vue";

// References and state with explicit types
const mapContainer: Ref<HTMLElement | null> = ref<HTMLElement | null>(null)
const currentStyle: Ref<string> = ref<string>('osm')
let map: Map | null = null
const activeUrbanLayers: Ref<UrbanLayer[]> = ref<UrbanLayer[]>([])
// Building layer URL
const batiLayer: string = String(import.meta.env.VITE_API_URL) + String(import.meta.env.VITE_BATI_LAYER_URL)

onMounted((): void => {
  if (!mapContainer.value) return

  map = initMap({
    container: mapContainer.value,
    maps,
    currentStyle: currentStyle.value,
    batiLayerUrl: batiLayer,
    onLoaded: (): void => {
      void switchMap(currentStyle.value)
      activeUrbanLayers.value.forEach((layer: UrbanLayer): void => {
        if (layer.visible) showUrbanLayerHelper(map as Map, layer)
      })
      setMeasureStyles()
    },
  })

  setTimeout(() => map?.resize(), 200)
})

/**
 * Switch basemap while preserving sources/layers and typed variables.
 */
async function switchMap(id: string): Promise<void> {
  if (!map) return

  const newStyle: MapStyle | undefined = (maps as MapStyle[]).find((s: MapStyle) => s.id === id)
  if (!newStyle) return

  currentStyle.value = id

  // If style is an object, reapply its first source and first layer (typed).
  if (typeof newStyle.source === 'object' && newStyle.source !== null) {
    const sourceRecord: Record<string, AnySourceData> | undefined = (newStyle.source as any).sources as Record<string, AnySourceData> | undefined
    if (sourceRecord) {
      const sourceNames: string[] = Object.keys(sourceRecord)
      if (sourceNames.length > 0) {
        const sourceName: string = sourceNames[0]
        const sourceDef: AnySourceData = sourceRecord[sourceName]
        if (!map.getSource(sourceName)) map.addSource(sourceName, sourceDef)
      }
    }

    const layersArr: AnyLayer[] = ((newStyle.source as any).layers as AnyLayer[] | undefined) ?? []
    if (layersArr.length > 0) {
      const baseLayer: AnyLayer = layersArr[0]
      if (!map.getLayer(baseLayer.id)) map.addLayer(baseLayer)
      map.moveLayer(baseLayer.id)
    }
  }

  map.once('idle', async (): Promise<void> => {
    try {
      await addBatiLayer(map as Map, batiLayer)
    } catch {
      // ignore errors adding base layers
    }

    // Reapply active urban layers (typed)
    activeUrbanLayers.value.forEach((layer: UrbanLayer): void => {
      if (layer.visible) {
        try {
          showUrbanLayerHelper(map as Map, layer)
        } catch {
          // ignore per-layer errors
        }
      }
    })

    enforceLayerOrder(map as Map);
  })
}

/**
 * Toggle or register an urban layer (typed).
 */
function showUrbanLayers(layer: UrbanLayer): void {
  const existing: UrbanLayer | undefined = activeUrbanLayers.value.find((l: UrbanLayer) => l.layerName === layer.layerName)
  if (existing) {
    existing.visible = layer.visible
  } else {
    // push a shallow copy to avoid unexpected external mutation
    activeUrbanLayers.value.push({ ...layer })
  }
  showUrbanLayerHelper(map as Map, layer)
}

onBeforeUnmount((): void => {
  map?.remove()
  map = null
})

function onFilterChange(filters: Filters): void {
  toggleFilteredLayer(
    map,
    filters.floodZone.yes,
    filters.floodZone.no,
    filters.ground_quality.strong,
    filters.ground_quality.mean
  );
}
</script>

<template>
  <div class="relative w-full h-full">
<!--    <div class="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 w-[350px]">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Rechercher..."
        class="flex-1 px-4 py-2 rounded-xl shadow-md border border-gray-300 bg-white
               focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <button
        @click="onSearch"
        class="px-4 py-2 bg-[#363a0F] text-white rounded-xl shadow-md
               active:scale-95 transition"
      >
        Rechercher
      </button>
    </div>-->

    <div class="absolute top-[30%] right-4 -translate-y-1/2 z-50 flex flex-col items-end space-y-2">
      <Menu @showUrbanLayers="showUrbanLayers" />
      <FilterBox @filter-change-all-layer="onFilterChange" />
      <ChuttableBati @filter-change-all-layer="onFilterChange" />
    </div>

    <div ref="mapContainer" class="absolute inset-0 w-full h-full"></div>

    <div
      class="absolute bottom-5 right-5 flex flex-row gap-2.5 bg-white/85 p-2.5 rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] z-20">
      <div
        v-for="m in maps"
        :key="m.id"
        :class="[
          'flex flex-col items-center cursor-pointer w-[90px] rounded-lg overflow-hidden bg-[#f9f9f9] border-2 border-transparent transition-transform duration-200 ease-in-out hover:shadow-[0_2px_6px_rgba(0,0,0,0.3)]',
          currentStyle === m.id ? 'border-[#4a90e2] scale-105' : '',
        ]"
        @click="switchMap(m.id)"
      >
        <img :src="m.thumbnail" alt="" class="w-full h-[60px] object-cover" />
        <span class="text-[12px] text-center py-1 text-black">{{ m.label }}</span>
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
