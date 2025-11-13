<template>
  <div class="drawer-side">
    <label for="my-drawer-3" aria-label="close sidebar" class="drawer-overlay"></label>
    <div class="bg-neutral-content min-h-full w-80 p-4 text-black">
      <div class="w-full flex justify-center items-center mb-6">
        <div class="h-34"></div>
      </div>

      <!-- Informations Section -->
      <div class="space-y-3">
        <!-- Qualité du sol -->
        <div class="bg-[#e3d7a7] rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-2">
            <Home class="w-5 h-5 text-amber-700" />
            <span class="font-semibold text-gray-800">Qualité du sol</span>
          </div>
          <p id="soil-quality" class="text-gray-700 ml-8 font-medium">
            {{ soilQuality || 'Non spécifiée' }}
          </p>
        </div>

        <!-- Zone inondable -->
        <!-- <div class="bg-[#e3d7a7] rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-2">
            <Building2 class="w-5 h-5 text-blue-700" />
            <span class="font-semibold text-gray-800">Zone inondable</span>
          </div>
          <p class="text-gray-700 ml-8 font-medium">
            {{ floodZone || 'Non déterminée' }}
          </p>
        </div> -->

        <!-- Toiture -->
        <div class="bg-[#e3d7a7] rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-2">
            <Building2 class="w-5 h-5 text-purple-700" />
            <span class="font-semibold text-gray-800">Toiture</span>
          </div>
          <p class="text-gray-700 ml-8 font-medium">
            {{ roofing || 'Non spécifiée' }}
          </p>
        </div>

        <!-- Nombre d'étages -->
        <div class="bg-[#e3d7a7] rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-2">
            <Building2 class="w-5 h-5 text-green-700" />
            <span class="font-semibold text-gray-800">Nombre d'étages</span>
          </div>
          <p class="text-gray-700 ml-8 font-medium">
            {{ floorsNumber || 'Non spécifié' }}
          </p>
        </div>

        <!-- Ecoles -->
        <div class="bg-[#e3d7a7] rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-2">
            <MapPin class="w-5 h-5 text-red-700" />
            <span class="font-semibold text-gray-800">Ecoles</span>
          </div>
          <div class="ml-8 space-y-1">
            <p class="text-gray-700 font-medium">Lycée: 234m</p>
          </div>
        </div>

        <!-- Batiment chuttable -->
        <div class="bg-[#e3d7a7] rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-2">
            <Building2 class="w-5 h-5 text-orange-700" />
            <span class="font-semibold text-gray-800">Batiment chuttable</span>
          </div>
        </div>
      </div>

      <!-- ChuttableSidebar Component -->
      <!-- <div class="mt-6">
        <ChuttableSidebar
          :chuttableStatus="chuttableStatus"
          @markChuttable="markChuttable"
          @markNonChuttable="markNonChuttable"
          @showDetails="showModal"
        />
      </div> -->
      <!-- Modal Component -->
      <!-- <ChuttableModal
      ref="traiteModal"
      :formData="formData"
      @confirm="handleModalConfirm"
      @close="closeTraiteModal"
    /> -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { Home, Building2, MapPin } from 'lucide-vue-next'
import {
  soilQuality,
  floodZone,
  chuttableStatus,
  roofing,
  floorsNumber,
} from '@/stores/drawer.state'
</script>

<style scoped></style>
