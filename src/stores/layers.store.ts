// filepath: /home/tamby/Documents/chutt/chutt-frontend/src/stores/layers.store.ts
import { defineStore } from "pinia";
import type { LayersRecord, UrbanLayer } from "@/types/maps";
import {type Ref, ref,reactive} from "vue";
export const  layers: Ref<LayersRecord>= reactive({
  pinel_abc: {
    name: "PLUi",
    visible: false,
    layerName: "pinelLayer",
    sourceName: "pinelSource",
    layerType: "raster",
    source: {
      type: "raster",
      tiles: [
        'https://datacarto.open-datara.fr/wms?' +
        'SERVICE=WMS&VERSION=1.3.0' +
        '&REQUEST=GetMap' +
        '&LAYERS=l_zonage_abc_s_r84' +
        '&STYLES=' +
        '&FORMAT=image/png' +
        '&TRANSPARENT=true' +
        '&CRS=EPSG:3857' +
        '&WIDTH=256' +
        '&HEIGHT=256' +
        '&BBOX={bbox-epsg-3857}',
      ],
      tileSize: 256,
    },
    paint: {
      "raster-opacity": 0.7,
    },
  },
  plu: {
    name: "PLU",
    visible: false,
    layerName: "pluLayer",
    sourceName: "pluSource",
    layerType: "raster",
    source: {
      type: "raster",
      tiles: [
        'https://data.geopf.fr/wms-v/ows?' +
        'LAYERS=zone_secteur' +
        '&Service=WMS' +
        '&Request=GetMap' +
        '&Version=1.3.0' +
        '&Format=image/png' +
        '&TRANSPARENT=true' +
        '&CRS=EPSG:3857' +
        '&STYLES=&WIDTH=256&HEIGHT=256' +
        '&BBOX={bbox-epsg-3857}',
      ],
      tileSize: 256,
    },
    paint: {
      "raster-opacity": 0.5,
    },
  },
  limite: {
    name: "Limites administratives",
    visible: false,
    layerName: "limitLayer",
    sourceName: "limiteSource",
    layerType: "raster",
    source: {
      type: "raster",
      tiles: [
        "https://data.geopf.fr/wmts?" +
        "SERVICE=WMTS" +
        "&VERSION=1.0.0" +
        "&REQUEST=GetTile" +
        "&LAYER=LIMITES_ADMINISTRATIVES_EXPRESS.LATEST" +
        "&STYLE=normal" +
        "&TILEMATRIXSET=PM" +
        "&FORMAT=image/png" +
        "&TileMatrix={z}" +
        "&TileCol={x}" +
        "&TileRow={y}",
      ],
      tileSize: 256,
    },
    paint: {
      "raster-opacity": 0.5,
    },
  },
  cadastre:{
    name: "Cadastre",
    visible: false,
    layerName: "cadastreLayer",
    sourceName: "cadastreSource",
    layerType: "raster",
    source: {
      type: "raster",
      tiles: [
        'https://data.geopf.fr/wms-v/ows?' +
        'layers=CADASTRALPARCELS.PCI_VECTEUR' +
        '&Service=WMS' +
        '&Request=GetMap' +
        '&Version=1.3.0' +
        '&Format=image/png' +
        '&TRANSPARENT=true' +
        '&CRS=EPSG:3857' +
        '&STYLES=&WIDTH=256&HEIGHT=256' +
        '&BBOX={bbox-epsg-3857}'
      ],
      tileSize: 256,
      attribution:
        '<a href="https://www.ign.fr/" target="_blank">' +
        '<img src="https://data.geopf.fr/annexes/ressources/logos/ign.gif" alt="IGN" style="height:1em;">' +
        '</a>',

    },
    paint: {
      "raster-opacity": 0.7,
    }

  },
});
export  const isMenuOpen: Ref<boolean> = ref(false);
export const useLayersStore = defineStore("layers", () => {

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
