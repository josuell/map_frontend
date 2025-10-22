<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { maps } from "@/data/maps.js";


const batiLayer = import.meta.env.VITE_API_URL + import.meta.env.VITE_BATI_LAYER_URL;
const mapContainer = ref(null);
let map = ref(null);
const currentStyle = ref("osm");
let hoveredFeatureId = ref(null);

// const batiLayer = "http://localhost:8000/api/tiles/batiments/{z}/{x}/{y}.pbf";
// let currentTileUrl = batiLayer




onMounted(() => {
  console.log("bati layer : ", batiLayer);
  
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
    map.addSource('bati_marseille_layer', {
      type: 'vector',
      tiles: [batiLayer],
      minzoom: 8,
      maxzoom: 18,
    });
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

    map.addLayer({
        'id': 'batiments-line',
        'type': 'line',
        'source': 'bati_marseille_layer',
        'source-layer': 'bati_marseille_layer',
        'paint': {
            'line-color': '#088',
            'line-width': 2
        }
    });

     map.on('mousemove', 'batiments-fill', (e) => {
      console.log("id:", e.features[0].properties);
      
      //  hoveredFeatureId.value = e.features[0].properties.id;

                if (e.features.length > 0) {
                    // Retirer le survol précédent
                    if (hoveredFeatureId.value !== null) {
                        map.setFeatureState(
                            { source: 'bati_marseille_layer', sourceLayer: 'bati_marseille_layer', id: hoveredFeatureId.value },
                            { hover: false }
                        );
                    }
                    
                    // Ajouter le nouveau survol
                    hoveredFeatureId.value = e.features[0].properties.id;
                    map.setFeatureState(
                        { source: 'bati_marseille_layer', sourceLayer: 'bati_marseille_layer', id: hoveredFeatureId.value },
                        { hover: true }
                    );
                    
                    map.getCanvas().style.cursor = 'pointer';
                }
            });

            map.on('mouseleave', 'batiments-fill', () => {
                if (hoveredFeatureId.value !== null) {
                    map.setFeatureState(
                        { source: 'bati_marseille_layer', sourceLayer: 'bati_marseille_layer', id: hoveredFeatureId.value },
                        { hover: false }
                    );
                }
                hoveredFeatureId.value = null;
                map.getCanvas().style.cursor = '';
            });

            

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
