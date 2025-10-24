<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import maplibregl, { Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { maps } from "@/data";
//import { useMapStore } from "@/stores/mapStore";

const mapContainer = ref<HTMLElement | null>(null);
let map: Map | null = null; // type
const currentStyle = ref<string | null>("osm");

onMounted(() => {
  const container = mapContainer.value;
  const styleObj = maps.find((s) => s.id === currentStyle.value);

  if (!container || !styleObj) return;

  map = new maplibregl.Map({
    container: container,
    style: styleObj.source,
    center: [7.5299, 47.5987],
    zoom: 12,
  });
  setTimeout(() => {
    map?.resize();
  }, 200);
});

function switchMap(id: string) {
  if (!map) return;

  const newStyle = maps.find((s) => s.id === id);
  if (newStyle) {
    map.setStyle(newStyle.source);
    currentStyle.value = id;
  }
}

onBeforeUnmount(() => {
  map?.remove();
  map = null;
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
