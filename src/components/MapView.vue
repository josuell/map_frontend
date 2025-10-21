<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { maps } from "@/data/maps.js";

const mapContainer = ref(null);
let map;
const currentStyle = ref("osm");
const batiLayer = import.meta.env.API_BASE_URL + BATI_LAYER_URL;

onMounted(() => {
  map = new maplibregl.Map({
    container: mapContainer.value,
    style: maps.find((s) => s.id === currentStyle.value).source,
    center: [5.4, 43.3],
    zoom: 13,
    maxZoom: 19,
    minZoom: 13,
    maxBounds: [
      [5.11, 43.17],
      [5.55, 43.45],
    ],
  });
  setTimeout(() => {
    map.resize();
  }, 200);
});



function switchMap(id) {
  if (!map) return;
  const newStyle = maps.find((s) => s.id === id);
  if (newStyle) {
    map.setStyle(newStyle.source);
    currentStyle.value = id;
  }
}

onBeforeUnmount(() => {
  if (map) map.remove();
});
</script>

<template>

  <div class="relative w-full h-full">
    <div ref="mapContainer" class="absolute inset-0 w-full h-full"></div>
    <div
      class="absolute bottom-5 left-5 flex flex-row gap-2.5 bg-white/85 p-2.5 rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.25)] z-20">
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
