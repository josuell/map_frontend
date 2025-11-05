<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, type Ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  initMap,
  addBatiLayer,
  setMeasureStyles,
  showUrbanLayers as showUrbanLayerHelper,
  moveDrawLayersToTop,
  addGroundLineLayer,
  toggleAllLayer,
  toggleGroundQualityLayer
} from '@/helpers'
import { maps } from "@/data"
import { Menu, FilterBox } from "@/components"
import type { UrbanLayer, Filters } from "@/types"
import type { Map, AnyLayer, AnySourceData } from 'maplibre-gl'
import type { MapStyle } from "@/types/maps"

// References and state with explicit types
const mapContainer: Ref<HTMLElement | null> = ref<HTMLElement | null>(null)
const currentStyle: Ref<string> = ref<string>('osm')
let map: Map | null = null
const activeUrbanLayers: Ref<UrbanLayer[]> = ref<UrbanLayer[]>([])
const showFilter: Ref<boolean> = ref<boolean>(false)
const showMenu: Ref<boolean> = ref<boolean>(false)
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

  moveDrawLayersToTop()

  map.once('idle', async (): Promise<void> => {
    try {
      await addBatiLayer(map as Map, batiLayer)
      await addGroundLineLayer(map as Map, batiLayer)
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

    moveDrawLayersToTop()
  })
}

/**
 * Toggle or register an urban layer (typed).
 */
function showUrbanLayers(layer: UrbanLayer): void {
  if (!map) return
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

function onFilterChangeGroundQuality(filters: Filters): void {
  toggleGroundQualityLayer(map, filters.ground_quality)
}
function onFilterChange(filters: Filters): void {
  toggleAllLayer(map, filters.all)
}
</script>

<template>
  <div class="relative w-full h-full">
    <div class="absolute top-[12%] right-1 z-50 flex flex-row space-x-2">
      <div v-if="showMenu" class="absolute right-full mr-2">
        <Menu @showUrbanLayers="showUrbanLayers" />
      </div>

      <button
        @click="showMenu = !showMenu; if (showMenu) showFilter = false;"
        class="bg-[#363a0f] text-white shadow-md rounded-full p-3 hover:bg-[#4a501a] transition"
        title="Show Layers Menu"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
          <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM13 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2h-2zM13 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2h-2z" />
        </svg>
      </button>
    </div>

    <div class="absolute top-[20%] right-1 z-50 flex flex-row space-x-2">
      <div
        v-if="showFilter"
        class="absolute right-full mr-2 p-3 rounded-xl shadow-lg  w-[260px] transition-all duration-300"
      >
        <FilterBox
          @filter-change-all-layer="onFilterChange"
          @filter-chage-ground-quality-layer="onFilterChangeGroundQuality"
          @close="showFilter = false" />
      </div>

      <button
        @click="showFilter = !showFilter; if (showFilter) showMenu = false;"
        class="bg-[#363a0f] text-white shadow-md rounded-full p-3 hover:bg-[#4a501a] transition"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none"
             viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L15 13.414V19a1 1 0 01-1.447.894l-4-2A1 1 0 019 17V13.414L3.293 6.707A1 1 0 013 6V4z" />
        </svg>
      </button>
    </div>

    <div ref="mapContainer" class="absolute inset-0 w-full h-full"></div>

    <div
      class="absolute bottom-5 right-5 flex flex-row gap-2.5 bg-white/85 p-2.5 rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] z-20"
    >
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
