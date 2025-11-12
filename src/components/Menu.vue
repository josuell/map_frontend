<script setup lang="ts">
import { ref, watch, toRaw, type Ref } from "vue";
import type { UrbanLayer, LayersRecord } from "@/types/maps";
import { HamburgerIcon, CloseIcon } from "@/assets/icons";
import { layers, isMenuOpen, isFilterOpen,isDrawerOpen } from '@/stores';

const emitMenu = defineEmits<{ (e: "showUrbanLayers", payload: UrbanLayer | LayersRecord): void }>();

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value;
  isFilterOpen.value = false;
  isDrawerOpen.value = false;
}

</script>

<template>
  <div class="relative z-50 flex items-start">
    
   <button @click="toggleMenu"
      class="btn btn-square btn-ghost bg-[#3a3f0a] text-white hover:bg-[#6F5D16] transition-all shadow-md z-[60] relative group">
      
      <HamburgerIcon v-if="!isMenuOpen" />
      <CloseIcon v-else />

      <span class="
        absolute right-full top-1/2 -translate-y-1/2  /* Positionnement à gauche */
        mr-2 px-3 py-1 
        bg-gray-800 text-white text-sm font-medium
        rounded-lg shadow-md whitespace-nowrap 
        opacity-0 group-hover:opacity-100 
        transition-opacity duration-300 pointer-events-none z-50
      ">
        Couches Urbaines
      </span>
    </button>

    <div v-show="isMenuOpen" class="card w-auto bg-[#F8F5E9] shadow-md absolute right-full mr-2 z-[50] whitespace-nowrap w-fit">
      <div class="card-body p-4 flex flex-col gap-3">
        <h2 class="card-title text-base font-semibold mb-2 text-black text-center">
          Couches Urbaines
        </h2>

        <div v-for="(layer, key) in layers" :key="key"
          class="form-control flex flex-row items-center justify-between border-b border-[#363a0F]/30 pb-1 gap-x-4">
          <span class="label-text text-black">{{ layer.name }}</span>
          <input type="checkbox" v-model="layer.visible" class="toggle bg-[#363a0F] ml-2"
            @change="emitMenu('showUrbanLayers', toRaw(layer))" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
