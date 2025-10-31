// filepath: /home/tamby/Documents/chutt/chutt-frontend/src/stores/layers.store.ts
import { defineStore } from "pinia";
import type { LayersRecord, UrbanLayer } from "@/types/maps";
import {ref} from "vue";

export const useLayersStore = defineStore("layers", () => {
  const layers = ref<LayersRecord>({});

  function setLayers(newLayers: LayersRecord) {
    layers.value = { ...newLayers };
    persist();
  }

  function setLayer(key: string, layer: UrbanLayer) {
    layers.value = { ...layers.value, [key]: layer };
    persist();
  }

  function toggleVisibility(key: string) {
    const l = layers.value[key];
    if (!l) return;
    layers.value = {
      ...layers.value,
      [key]: { ...l, visible: !l.visible },
    };
    persist();
  }

  function persist() {
    try {
      localStorage.setItem("chutt_layers", JSON.stringify(layers.value));
    } catch { /* ignore */ }
  }

  function hydrate() {
    try {
      const raw = localStorage.getItem("chutt_layers");
      if (raw) layers.value = JSON.parse(raw);
    } catch { /* ignore */ }
  }

  hydrate();

  return { layers, setLayers, setLayer, toggleVisibility };
});
