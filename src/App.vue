<script setup>
import MapView from './components/MapView.vue'
import ChuttableModal from './components/ChuttableModal.vue'
import ChuttableSidebar from './components/ChuttableSidebar.vue'
import Logo from './assets/images/logo_.png'
import { isDrawerOpen, soilQuality, floodZone, chuttableStatus } from '@/stores'
import { useChuttable } from '@/composables/useChuttable'

// Use composable for all chuttable logic
const {
  formData,
  traiteModal,
  showModal,
  closeTraiteModal,
  markChuttable,
  markNonChuttable,
  handleModalConfirm,
} = useChuttable()
import { MapView, CollapsibleItem } from "@/components";
import Logo from './assets/images/logo_.png';
import { isDrawerOpen, soilQuality, floodZone, roofing, floorsNumber } from "@/stores";
import { Home, Building2, MapPin } from "lucide-vue-next";

const collapsibleItems = [
  { label: "Qualité du sol", icon: Home, value: soilQuality },
  { label: "Zone inondable", icon: Building2, value: floodZone },
  { label: "Toiture", icon: Building2, value: roofing },
  { label: "Nombre d'étages", icon: Building2, value: floorsNumber },
  { label: "Lycée", icon: MapPin, value: "234m" },
];

</script>

<template>
  <div class="drawer h-screen">
    <input id="my-drawer-3" type="checkbox" class="drawer-toggle" v-model="isDrawerOpen" />

    <div class="drawer-content flex flex-col">
      <div
        class="absolute top-5 left-5 bg-neutral-content/90 p-3 rounded-xl shadow-lg z-30 flex items-center justify-center"
      >
        <img :src="Logo" alt="CHUTT Logo" class="h-auto w-65" />
      </div>

      <div class="flex-1 relative w-full">
        <MapView />
      </div>
    </div>

    <div class="drawer-side">
      <label for="my-drawer-3" aria-label="close sidebar" class="drawer-overlay"></label>
      <ul class="menu bg-neutral-content min-h-full w-80 p-4 text-black">
        <li class="w-full">
          <a
            class="w-full flex justify-center items-center hover:bg-transparent active:bg-transparent focus:bg-transparent"
          >
            <div class="h-34"></div>
          </a>
        </li>
        <!-- Collapsible Item 1 -->
        <li>
          <details>
            <summary class="flex items-center justify-between bg-[#e3d7a7]">
              <span class="flex items-center info-content gap-2">
                <Home class="w-1 h-1" />
                <span>Qualité du sol</span>
              </span>
              <ChevronDown class="w-4 h-4" />
            </summary>
            <ul class="ml-6">
              <li>
                <a id="soil-quality" class="text-black hover:bg-neutral-300">{{ soilQuality }}</a>
              </li>
            </ul>
          </details>
        </li>

        <!-- Collapsible Item 2 -->
        <li>
          <details>
            <summary class="flex items-center justify-between bg-[#e3d7a7]">
              <span class="flex items-center gap-2">
                <Building2 class="w-1 h-1" />
                <span>Zone inondable</span>
              </span>
              <ChevronDown class="w-4 h-4" />
            </summary>
            <ul class="ml-6">
              <li>
                <a class="text-black hover:bg-neutral-300">{{ floodZone }}</a>
              </li>
            </ul>
          </details>
        </li>

        <!-- Collapsible Item 3 -->
        <li>
          <details>
            <summary class="flex items-center justify-between bg-[#e3d7a7]">
              <span class="flex items-center gap-2">
                <MapPin class="w-1 h-1" />
                <span>Ecoles</span>
              </span>
              <ChevronDown class="w-4 h-4" />
            </summary>
            <ul class="ml-6">
              <li><a class="text-black hover:bg-neutral-300">Draw Area</a></li>
              <li><a class="text-black hover:bg-neutral-300">Measure Distance</a></li>
            </ul>
          </details>
        </li>

        <!-- ChuttableSidebar Component -->
        <ChuttableSidebar
          :chuttableStatus="chuttableStatus"
          @markChuttable="markChuttable"
          @markNonChuttable="markNonChuttable"
          @showDetails="showModal"
        />
        <CollapsibleItem v-for="(item, index) in collapsibleItems" :key="index" :label="item.label" :icon="item.icon"
          :value="item.value" />
      </ul>
    </div>

    <!-- Modal Component -->
    <ChuttableModal
      ref="traiteModal"
      :formData="formData"
      @confirm="handleModalConfirm"
      @close="closeTraiteModal"
    />
  </div>
</template>
