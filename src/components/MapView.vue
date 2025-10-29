<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import maplibregl, { Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { maps } from "@/data";
import Menu from "@/components/Menu.vue";
import type { MapStyle, UrbanLayer } from "@/types/maps";

const batiLayer = import.meta.env.VITE_API_URL + import.meta.env.VITE_BATI_LAYER_URL;
const mapContainer = ref<HTMLElement | null>(null);
let map: Map | null = null;
const currentStyle = ref<string>("osm");

onMounted(() => {
  const container: HTMLElement | null = mapContainer.value;
  const styleObj = (maps as MapStyle[]).find((s) => s.id === currentStyle.value);

  if (!container || !styleObj) return;

  map = new maplibregl.Map({
    container: mapContainer.value,
    style: maps.find((s) => s.id === currentStyle.value)?.source || "",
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
  });

  setTimeout(() => {
    map?.resize();
  }, 200);
});

function switchMap(id: string) {
  if (!map) return;

  const newStyle = maps.find((s) => s.id === id);
  if (!newStyle) return;

  currentStyle.value = id;

  const onStyleLoad = () => addBatiLayer();

  map.setStyle(newStyle.source);

  map.once('idle', onStyleLoad);
}


function addBatiLayer() {
  // make sure style is loaded before adding sources/layers
  if (!map?.style || !map.isStyleLoaded?.()) {
    // if style not loaded yet, listen once and retry
    map?.once('styledata', () => {
      // slight delay to ensure style internals ready
      setTimeout(() => addBatiLayer(), 50);
    });
    return;
  }

  // add source if missing
  if (!map.getSource('bati_marseille_layer')) {
    map.addSource('bati_marseille_layer', {
      type: 'vector',
      tiles: [batiLayer],
      minzoom: 8,
      maxzoom: 18,
    });
  }

  // Fill layer
  if (!map.getLayer('batiments-fill')) {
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
  if (!map.getLayer('batiments-line')) {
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

  // ✅ Click event that triggers the drawer
  map.on("click", "batiments-fill", (e) => {
    console.log("Bâtiment cliqué", e);
    console.log("feature length:", e.features.length);
    console.log("feature properties:", e.features[0].properties);
    document.getElementById('my-drawer-3').checked = true

  });
}

async function showUrbanLayers(layer: UrbanLayer) {
  try {

    if (layer.visible) {
      if (!map.getSource(layer.sourceName)) {
        map.addSource(layer.sourceName, layer.source);
      }

      if (!map.getLayer(layer.layerName)) {
        map.addLayer({
          id: layer.layerName,
          type: layer.layerType as any,
          source: layer.sourceName,
          layout: { visibility: "visible" },
          paint: layer.paint as any,
        });
      } else {
        map.setLayoutProperty(layer.layerName, "visibility", "visible");
      }
    } else {
      if (map.getLayer(layer.layerName)) {
        map.setLayoutProperty(layer.layerName, "visibility", "none");
      }
    }
  } catch (e) {
  }
}


onBeforeUnmount(() => {
  map?.remove();
  map = null;
});
</script>


<template>
  <div class="relative w-full h-full">
    <div class="absolute top-[10%] right-4 -translate-y-1/2 z-50">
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