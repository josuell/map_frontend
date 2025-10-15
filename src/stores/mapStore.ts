import { defineStore } from "pinia";
import { fetchHighBuildings } from "@/api/mapApi";
import { maps } from "@/data/maps"; // ton fichier maps existant

export const useMapStore = defineStore("map", {
  state: () => ({
    currentStyle: 'osm',
    mapsList: maps,

    buildings: null as any | null,
    loading: false,
    error: null as string | null,
  }),
  getters: {
    currentMap: (state) => state.mapsList.find(m => m.id === state.currentStyle),
  },
  actions: {
    switchMap(id: string) {
      this.currentStyle = id;
    },

    async loadBuildings(minHeight = 50) {
      this.loading = true;
      this.error = null;
      try {
        this.buildings = await fetchHighBuildings(minHeight);
      } catch (err: any) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
  },
});

