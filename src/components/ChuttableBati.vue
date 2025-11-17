<script setup lang="ts">

import {changeCenterMap} from "@/helpers";
import ImgLogo from "../assets/images/CHUTT.png";


function goToBatiChutt(){
  changeCenterMap(779)
}
</script>
<template>
  <div class="relative z-50 flex items-start">

    <button @click="goToBatiChutt"
            class="btn btn-square btn-ghost bg-[#3a3f0a] text-white hover:bg-[#6F5D16] transition-all shadow-md z-[60] relative group">

      <img
        :src="ImgLogo"
      alt="Bâtiment"
      class="w-6 h-6 object-contain"
      />

      <span class="
        absolute right-full top-1/2 -translate-y-1/2
        mr-2 px-3 py-1
        bg-gray-800 text-white text-sm font-medium
        rounded-lg shadow-md whitespace-nowrap
        opacity-0 group-hover:opacity-100
        transition-opacity duration-300 pointer-events-none z-50
      ">
        Batiment CHUTTable
      </span>
    </button>

  </div>
</template>
