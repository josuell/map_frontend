<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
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
import { Map } from 'maplibre-gl'

// Références et états
const mapContainer = ref<HTMLElement | null>(null)
const currentStyle = ref<string>('osm')
let map: Map | null = null
const activeUrbanLayers = ref<UrbanLayer[]>([])
const showFilter = ref(false) // ✅ état pour afficher / masquer la box filtre
const showMenu = ref(false)
// URL de la couche bâtiment
const batiLayer = import.meta.env.VITE_API_URL + import.meta.env.VITE_BATI_LAYER_URL

onMounted(() => {
  if (!mapContainer.value) return

  map = initMap({
    container: mapContainer.value,
    maps,
    currentStyle: currentStyle.value,
    batiLayerUrl: batiLayer,
    onLoaded: () => {
      switchMap(currentStyle.value)
      activeUrbanLayers.value.forEach((layer) => {
        if (layer.visible) showUrbanLayerHelper(map!, layer)
      })
      setMeasureStyles()
    },
  })

  setTimeout(() => map?.resize(), 200)
})

async function switchMap(id: string): Promise<void> {
  if (!map) return
  const newStyle = maps.find((s) => s.id === id)
  if (!newStyle) return
  currentStyle.value = id
  const source = newStyle.source.sources
  const sourceName = Object.keys(source)[0]
  if (!map.getSource(sourceName)) map.addSource(sourceName, source[sourceName])
  const layer = newStyle.source.layers[0]
  if (!map.getLayer(layer.id)) map.addLayer(layer)

  map.moveLayer(layer.id)
  moveDrawLayersToTop()
  map.once("idle", async () => {
    try {
      await addBatiLayer(map!, batiLayer)
      await addGroundLineLayer(map!, batiLayer)
    } catch (e) {
      console.warn("⚠️ Erreur addBatiLayer / addGroundLineLayer:", e)
    }
    activeUrbanLayers.value.forEach((layer) => {
      if (layer.visible) {
        try {
          showUrbanLayerHelper(map!, layer)
        } catch (err) {
          console.warn(`Erreur lors du rechargement de la couche ${layer.layerName}:`, err)
        }
      }
    })
    moveDrawLayersToTop()
  })
}

function showUrbanLayers(layer: UrbanLayer) {
  if (!map) return
  const existing = activeUrbanLayers.value.find((l) => l.layerName === layer.layerName)
  if (existing) existing.visible = layer.visible
  else activeUrbanLayers.value.push(layer)
  showUrbanLayerHelper(map, layer)
}

onBeforeUnmount(() => {
  map?.remove()
  map = null
})

function onFilterChangeGroundQuality(filters: Filters) {
  toggleGroundQualityLayer(map, filters.ground_quality)
}
function onFilterChange(filters: Filters) {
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
        title="Afficher Menu Couches"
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
