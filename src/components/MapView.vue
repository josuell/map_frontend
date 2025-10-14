<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import '@/assets/styles/map.scss';
import { maps } from '@/data/maps.js'

const mapContainer = ref(null);
let map;

const currentStyle = ref("osm");

onMounted(() => {
  map = new maplibregl.Map({
    container: mapContainer.value,
    style: maps.find((s) => s.id === currentStyle.value).source,
    center: [7.5299, 47.5987],
    zoom: 12,
  });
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
  <div class="map-wrapper">
    <div ref="mapContainer" class="map-container"></div>
    <div class="map-card-list">
      <div v-for="map in maps" :key="map.id" :class="['map-card', { active: currentStyle === map.id }]"
        @click="switchMap(map.id)">
        <img :src="map.thumbnail" alt="" class="map-thumb" />
        <span>{{ map.label }}</span>
      </div>
    </div>
  </div>
</template>
