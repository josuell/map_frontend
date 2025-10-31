<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import "maplibre-gl/dist/maplibre-gl.css";
import { maps } from "@/data";
import Menu from "@/components/Menu.vue";
import { initMap, addBatiLayer,setMeasureStyles, showUrbanLayers as showUrbanLayerHelper } from "@/helpers";
import type { Map, UrbanLayer } from "@/types/maps";

const mapContainer = ref<HTMLElement | null>(null);
const currentStyle = ref<string>("osm");
let map: Map | null = null;

// On garde ici les couches urbaines actives
const activeUrbanLayers = ref<UrbanLayer[]>([]);

// URL de la couche bâtiment
const batiLayer = import.meta.env.VITE_API_URL + import.meta.env.VITE_BATI_LAYER_URL;

onMounted(() => {
  if (!mapContainer.value) return;

  map = initMap({
    container: mapContainer.value,
    maps,
    currentStyle: currentStyle.value,
    batiLayerUrl: batiLayer,
    onLoaded: () => {
      // Quand la carte est initialisée
      activeUrbanLayers.value.forEach((layer) => {
        if (layer.visible) showUrbanLayerHelper(map!, layer);
      });
      setMeasureStyles();
    },
  });

  setTimeout(() => map?.resize(), 200);
});

/**
 * Change le fond de carte tout en gardant les couches urbaines visibles
 */
async function switchMap(id: string) {
  if (!map) return;

  const newStyle = maps.find((s) => s.id === id);
  if (!newStyle) return;

  currentStyle.value = id;
  map.setStyle(newStyle.source);

  map.once("styledata", () => {
    const waitForStyle = () => {
      if (!map!.isStyleLoaded()) {
        requestAnimationFrame(waitForStyle);
        return;
      }

      // ✅ Le style est prêt ici
      addBatiLayer(map!, batiLayer);

      for (const layer of activeUrbanLayers.value) {
        if (layer.visible) {
          if (map!.getSource(layer.sourceName)) {
            map!.removeSource(layer.sourceName);
          }
          if (map!.getLayer(layer.layerName)) {
            map!.removeLayer(layer.layerName);
          }

          showUrbanLayerHelper(map!, { ...layer, visible: true });
        }
      }
    };

    waitForStyle();
  });
}
/**
 * Affichage des couches dans le menu
 */
function showUrbanLayers(layer: UrbanLayer) {
  if (!map) return;

  const existing = activeUrbanLayers.value.find((l) => l.layerName === layer.layerName);
  if (existing) {
    existing.visible = layer.visible;
  } else {
    activeUrbanLayers.value.push(layer);
  }

  console.log("LLLLLLLLLLLLLLL  ", layer)
  showUrbanLayerHelper(map, layer);
}

onBeforeUnmount(() => {
  map?.remove();
  map = null;
});
</script>

<template>
  <div class="relative w-full h-full">
    <div class="absolute top-[10%] right-0 -translate-y-1/2 z-10">
      <Menu @showUrbanLayers="showUrbanLayers" />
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
