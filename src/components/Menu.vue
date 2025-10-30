<script setup lang="ts">
import { ref, watch , toRaw, type Ref }  from "vue";
import type { UrbanLayer, LayersRecord } from "@/types/maps";

const isMenuOpen: Ref<boolean> = ref(false);

const  layers: Ref<LayersRecord>= ref({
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

const emitMenu = defineEmits<{
  (e: "showUrbanLayers", payload: UrbanLayer | LayersRecord): void
}>();

watch(layers,(newLayer) => {
  emitMenu("showUrbanLayers", newLayer as LayersRecord);
},{deep:true});

function toggleMenu(){
  isMenuOpen.value = !isMenuOpen.value;
}

</script>

<template>

  <div class="absolute top-[5%] right-4 z-50">
    <button
      @click="toggleMenu"
      class="btn btn-square btn-ghost bg-[#3a3f0a] text-white hover:bg-[#6F5D16] transition-all shadow-md z-[60]"
    >
      <svg
        v-if="!isMenuOpen"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        class="inline-block h-6 w-6 stroke-current"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M4 6h16M4 12h16M4 18h16"
        />
      </svg>

      <svg
        v-else
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        class="inline-block h-6 w-6 stroke-current"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>

    <div
      v-show="isMenuOpen"
      class="card w-auto bg-[#F8F5E9] shadow-md mt-2 absolute right-0 z-[50]"
    >
      <div class="card-body p-4 flex flex-col gap-3">
        <h2 class="card-title text-base font-semibold mb-2 text-black text-center">
          Couches Urbaines
        </h2>

        <div
          v-for="(layer, key) in layers"
          :key="key"
          class="form-control flex flex-row items-center justify-between border-b border-[#363a0F]/30 pb-1 gap-x-4"
        >
          <span class="label-text text-black">{{ layer.name }}</span>
          <input
            type="checkbox"
            v-model="layer.visible"
            class="toggle bg-[#363a0F] ml-2"
            @change="emitMenu('showUrbanLayers', toRaw(layer))"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
