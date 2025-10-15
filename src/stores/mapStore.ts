import { defineStore } from 'pinia'
import { maps } from '@/data/maps'

export const useMapStore = defineStore('map', {
  state: () => ({
    currentStyle: 'osm',
    mapsList: maps,
  }),
  getters: {
    currentMap: (state) => state.mapsList.find(m => m.id === state.currentStyle),
  },
  actions: {
    switchMap(id: string) {
      this.currentStyle = id
    }
  }
})
