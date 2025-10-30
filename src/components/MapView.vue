<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { maps } from "@/data/maps.js";
import FilterBox from "@/components/FilterBox.vue";

const batiLayer = import.meta.env.VITE_API_URL + import.meta.env.VITE_BATI_LAYER_URL;
const mapContainer = ref(null);
let map = null;
const currentStyle = ref("osm");
let hoveredFeatureId = ref(null);

onMounted(() => {
  map = new maplibregl.Map({
    container: mapContainer.value,
    style: maps.find((s) => s.id === currentStyle.value).source,
    center: [5.4, 43.3],
    zoom: 13,
    maxZoom: 19,
    minZoom: 8,
    maxBounds: [
      [5.11, 43.17],
      [5.55, 43.45],
    ],
  });

  map.on('load', () => {
    addBatiLayer();
    addGroundLineLayer();
  });

  setTimeout(() => {
    map.resize();
  }, 200);
});

function switchMap(id) {
  if (!map) return;
  const newStyle = maps.find((s) => s.id === id);
  if (!newStyle) return;

  currentStyle.value = id;

  const onStyleLoad = () => {
    addBatiLayer();
    addGroundLineLayer();
  };

  map.setStyle(newStyle.source);

  map.once('idle', onStyleLoad);
}

function addGroundLineLayer(){
  if(!map)return;

  if(!map.getSource('ground_grip_layer')){
    map.addSource('ground_grip_layer', {
      type: 'vector',
      tiles: [batiLayer],
      minzoom: 0,
      maxzoom: 18
    });

    map.addLayer({
        'id': 'ground-line',
        'type': 'line',
        'source': 'ground_grip_layer',
        'source-layer': 'ground_grip_layer',
        'paint': {
            'line-color': '#088',
            'line-width': 2
        }
    });

    map.addLayer({
        'id': 'ground-grip-fill',
        'type': 'fill',
        'source': 'ground_grip_layer',
        'source-layer': 'ground_grip_layer',
        'paint': {
            'fill-color': [
                'case',
                ['boolean', ['feature-state', 'hover'], false],
                '#8a0623ff',
                'rgba(204, 158, 6, 1)'
            ],
            'fill-opacity': [
                'case',
                ['boolean', ['feature-state', 'hover'], false],
                0.6,
                0.4
            ]
        }
    });
  }
}



function addBatiLayer(){
  // make sure style is loaded before adding sources/layers
  if (!map.style || !map.isStyleLoaded?.()) {
    // if style not loaded yet, listen once and retry
    console.log('[addBatiLayer] style not loaded, will wait for style.load');
    map.once('styledata', () => {
      // slight delay to ensure style internals ready
      setTimeout(() => addBatiLayer(), 50);
    });
    return;
  }

  // add source if missing
  if(!map.getSource('bati_marseille_layer')){
    map.addSource('bati_marseille_layer', {
      type: 'vector',
      tiles: [batiLayer],
      minzoom: 8,
      maxzoom: 18,
    });
  }

  // Fill layer
  if(!map.getLayer('batiments-fill')){
    map.addLayer({
      'id': 'batiments-fill',
      'type': 'fill',
      'source': 'bati_marseille_layer',
      'source-layer': 'bati_marseille_layer',
      'paint': {
          'fill-color': [
              'case',
              ['boolean', ['feature-state', 'hover'], false],
              '#FFC107',
              '#088'
          ],
          'fill-opacity': [
              'case',
              ['boolean', ['feature-state', 'hover'], false],
              0.6,
              0.4
          ]
      }
    });
  }

  // Line layer
  if(!map.getLayer('batiments-line')){
    map.addLayer({
      'id': 'batiments-line',
      'type': 'line',
      'source': 'bati_marseille_layer',
      'source-layer': 'bati_marseille_layer',
      'paint': {
          'line-color': '#088',
          'line-width': 2
      }
    })
  }

  // Rebind hover safely
  handleHoverEvent();
}

function handleHoverEvent() {
  // Remove previous handlers to avoid multiple bindings
  try {
    map.off("mousemove", "batiments-fill");
    map.off("mouseleave", "batiments-fill");
  } catch (e) {
    // ignore: might throw if events not registered yet
  }

  map.on("mousemove", "batiments-fill", (e) => {
    if (!e.features?.length) return;

    const feature = e.features[0];
    const fid = feature.id ?? feature.properties?.id ?? feature.properties?.fid ?? feature.properties?.pk;
    if (fid == null) return;

    // remove previous hover state if different
    if (hoveredFeatureId.value != null && hoveredFeatureId.value !== fid) {
      map.setFeatureState(
        { source: "bati_marseille_layer", sourceLayer: "bati_marseille_layer", id: hoveredFeatureId.value },
        { hover: false }
      );
    }

    hoveredFeatureId.value = fid;
    map.setFeatureState(
      { source: "bati_marseille_layer", sourceLayer: "bati_marseille_layer", id: fid },
      { hover: true }
    );

    map.getCanvas().style.cursor = "pointer";
  });

  map.on("mouseleave", "batiments-fill", () => {
    if (hoveredFeatureId.value != null) {
      map.setFeatureState(
        { source: "bati_marseille_layer", sourceLayer: "bati_marseille_layer", id: hoveredFeatureId.value },
        { hover: false }
      );
    }
    hoveredFeatureId.value = null;
    map.getCanvas().style.cursor = "";
  });
}

function toggleGroundQualityLayer(show){
  if(!map)return;
  const layers = ['ground-grip-fill', 'ground-line'];
  layers.forEach(layerId => {
    if(map.getLayer(layerId)){
      map.setLayoutProperty(layerId, 'visibility', show ? 'visible' : 'none');
    }
  });
}
function onFilterChangeGroundQuality(filters){
  toggleGroundQualityLayer(filters.ground_quality);
}

function toggleAllLayer(show){
  if(!map)return;
  const layers = ['batiments-fill', 'batiments-line'];
  layers.forEach(layerId => {
    if(map.getLayer(layerId)){
      map.setLayoutProperty(layerId, 'visibility', show ? 'visible' : 'none');
    }
  });
}

function onFilterChange(filters){
  toggleAllLayer(filters.all);
}

onBeforeUnmount(() => {
  if (map) map.remove();
});
</script>


<template>
  <div class="relative w-full h-full">
    <div class="absolute top-[15%] right-4 -translate-y-1/2 z-30">
      <FilterBox @filter-change-all-layer="onFilterChange" @filter-chage-ground-quality-layer="onFilterChangeGroundQuality"/>
    </div>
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
