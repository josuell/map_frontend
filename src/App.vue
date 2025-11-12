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
</script>

<template>
  <!-- Drawer wrapper (no lg:drawer-open) -->
  <div class="drawer h-screen">
    <!-- Drawer toggle -->
    <input id="my-drawer-3" type="checkbox" class="drawer-toggle" v-model="isDrawerOpen" />

    <!-- Drawer content -->
    <div class="drawer-content flex flex-col">
      <!-- 🌟 Floating logo card (replaces navbar) -->
      <div
        class="absolute top-5 left-5 bg-neutral-content/90 p-3 rounded-xl shadow-lg z-30 flex items-center justify-center"
      >
        <img :src="Logo" alt="CHUTT Logo" class="h-auto w-65" />
      </div>

      <!-- Main map content -->
      <div class="flex-1 relative w-full">
        <MapView />
      </div>
    </div>

    <!-- Drawer side -->
    <div class="drawer-side">
      <label for="my-drawer-3" aria-label="close sidebar" class="drawer-overlay"></label>
      <ul class="menu bg-neutral-content min-h-full w-80 p-4 text-black">
        <!-- Logo -->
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
