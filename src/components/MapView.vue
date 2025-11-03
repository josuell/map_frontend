<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import "maplibre-gl/dist/maplibre-gl.css";
import { maps } from "@/data";
import { Menu, FilterBox } from "@/components";
import { initMap, showUrbanLayers as showUrbanLayerHelper, addBatiLayer, addGroundLineLayer, toggleAllLayer, toggleGroundQualityLayer } from "@/helpers";
import type { UrbanLayer, Filters } from "@/types";
import { Map } from 'maplibre-gl'

const mapContainer = ref<HTMLElement | null>(null);
const currentStyle = ref<string>("osm");
let map: Map | null = null;

const batiLayer = import.meta.env.VITE_API_URL + import.meta.env.VITE_BATI_LAYER_URL;

onMounted(() => {
  if (!mapContainer.value) return;

  map = initMap({
    container: mapContainer.value,
    maps,
    currentStyle: currentStyle.value,
    batiLayerUrl: batiLayer,
  });

  setTimeout(() => map?.resize(), 200);
});

function switchMap(id: string) {
  if (!map) return;
  const newStyle = maps.find((s) => s.id === id);
  if (!newStyle) return;
  currentStyle.value = id;
  map.setStyle(newStyle.source);
  map.once("idle", () => {
    addBatiLayer(map!, batiLayer);
    addGroundLineLayer(map!, batiLayer);
  });
}

const showUrbanLayers = (layer: UrbanLayer) => {
  if (!map) return;
  showUrbanLayerHelper(map, layer);
}


onBeforeUnmount(() => {
  map?.remove();
  map = null;
});

function onFilterChangeGroundQuality(filters: Filters) {
  console.log('Ground Quality Filter Changed:', filters);
  toggleGroundQualityLayer(map, filters.ground_quality)
}

function onFilterChange(filters: Filters) {
  console.log('All Layer Filter Changed:', filters);
  toggleAllLayer(map, filters.all)
}
</script>

<template>
  <div class="relative w-full h-full">
    <div class="absolute top-[40%] right-4 -translate-y-1/2 z-50 flex flex-col items-end space-y-2">
      <Menu @showUrbanLayers="showUrbanLayers" />
      <FilterBox @filter-change-all-layer="onFilterChange"
        @filter-chage-ground-quality-layer="onFilterChangeGroundQuality" />
    </div>


    <div ref="mapContainer" class="absolute inset-0 w-full h-full"></div>
    <div
      class="absolute bottom-5 right-5 flex flex-row gap-2.5 bg-white/85 p-2.5 rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] z-20">
      <div v-for="map in maps" :key="map.id" :class="[
        'flex flex-col items-center cursor-pointer w-[90px] rounded-lg overflow-hidden bg-[#f9f9f9] border-2 border-transparent transition-transform duration-200 ease-in-out hover:shadow-[0_2px_6px_rgba(0,0,0,0.3)]',
        currentStyle === map.id ? 'border-[#4a90e2] scale-105' : '',
      ]" @click="switchMap(map.id)">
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