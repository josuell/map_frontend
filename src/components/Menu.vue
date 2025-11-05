<script setup lang="ts">
import { ref, watch , toRaw, type Ref }  from "vue";
import type { UrbanLayer, LayersRecord } from "@/types/maps";
import {layers} from '@/stores'; // ⚠️ Retirer isMenuOpen de l'import : import {layers, isMenuOpen} from '@/stores';

// ⚠️ Retirer la fonction toggleMenu()
/*
function toggleMenu(){
  isMenuOpen.value = !isMenuOpen.value;
}
*/

const emitMenu = defineEmits<{
  (e: "showUrbanLayers", payload: UrbanLayer | LayersRecord): void
}>();
</script>

<template>
  <div class="z-50">
    <div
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
