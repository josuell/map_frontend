import { defineStore } from "pinia";
import { fetchHighBuildings } from "@/api/map.api";
import { maps } from "@/data";

/**
 * Type representing a single map style configuration.
 */
interface MapStyle {
  id: string;
  name: string;
  source: string;
  [key: string]: any;
}

/**
 * Type representing a building fetched from the API.
 */
interface Building {
  id: number;
  name?: string;
  height: number;
  coordinates: [number, number];
  [key: string]: any;
}

/**
 * Store state type definition.
 */
interface MapState {
  currentStyle: string;
  mapsList: MapStyle[];
  buildings: Building[] | null;
  loading: boolean;
  error: string | null;
}

/**
 * Pinia store for managing map styles and building data.
 */
export const useMapStore = defineStore("map", {
  state: (): MapState => ({
    currentStyle: "osm",
    mapsList: maps,
    buildings: null,
    loading: false,
    error: null,
  }),

  getters: {
    currentMap: (state): MapStyle | undefined =>
      state.mapsList.find((m) => m.id === state.currentStyle),
  },

  actions: {
    /**
     * Switch the current map style by its ID.
     */
    switchMap(id: string): void {
      this.currentStyle = id;
    },

    /**
     * Fetch high-rise buildings and update state.
     */
    async loadBuildings(minHeight = 50): Promise<void> {
      this.loading = true;
      this.error = null;

      try {
        this.buildings = await fetchHighBuildings(minHeight);
      } catch (err) {
        if (err instanceof Error) {
          this.error = err.message;
        } else {
          this.error = String(err);
        }
      } finally {
        this.loading = false;
      }
    },
  },
});

export const minZoom:number=8;
export const maxZoom:number=18;
export const specialZoom:number=20;
export const latitude:number =43.305994;
export const longitude:number =5.371737;
export const idBatiment:number = 779;
export const speedZoom:number = 1.2;


