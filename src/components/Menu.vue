<script setup lang="ts">
import { ref, watch , toRaw, type Ref }  from "vue";
import type { UrbanLayer, LayersRecord } from "@/types/maps";
import {layers,isMenuOpen} from '@/stores';




const emitMenu = defineEmits<{
  (e: "showUrbanLayers", payload: UrbanLayer | LayersRecord): void
}>();

function toggleMenu(){
  console.log("toggleMenu", isMenuOpen);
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
