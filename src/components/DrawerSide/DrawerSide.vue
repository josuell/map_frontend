<script setup lang="ts">
import { Home, Building2, MapPin } from 'lucide-vue-next'
import {
  soilQuality,
  roofing,
  floorsNumber,
  idBuilding,
} from '@/stores'

import { StaticContent } from '@/components';

const items = [
  {
    label: 'Batiment chuttable',
    icon: Building2,
    color: 'text-orange-700',
    value: null,
  },
  {
    label: 'Qualité du sol',
    icon: Home,
    color: 'text-amber-700',
    value: soilQuality|| null,
  },
  {
    label: 'Toiture',
    icon: Building2,
    color: 'text-purple-700',
    value: roofing|| null,
  },
  {
    label: "Nombre d'étages",
    icon: Building2,
    color: 'text-green-700',
    value: floorsNumber || null,
  },
  {
    label: 'Adresse',
    icon: Building2,
    color: 'text-orange-700',
    value: null,
  },
  {
    label: 'Emprise au sol',
    icon: Building2,
    color: 'text-orange-700',
    value: null,
  },
]
</script>


<template>
  <div class="drawer-side">
    <label for="my-drawer-3" aria-label="close sidebar" class="drawer-overlay"></label>

    <div class="bg-neutral-content min-h-full w-80 p-4 text-black">
      <div class="w-full flex justify-center items-center mb-3 mt-37">
        <span class="font-semibold">CARACTERISTIQUES DU BATIMENT</span>
      </div>

      <StaticContent v-if="idBuilding == 779" />

      <div v-else class="space-y-3">
        <div v-for="item in items" :key="item.label"
          class="bg-[#e3d7a7] rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3">
            <component :is="item.icon" class="w-5 h-5" :class="item.color" />
            <span class="font-semibold">{{ item.label }}</span>
          </div>

          <div v-if="item.value" class="ml-8 text-gray-700 font-medium">
            {{ item.value }}
          </div>

          <div v-else-if="item.children" class="ml-8">
            <div v-for="(c, index) in item.children" :key="index" class="text-gray-700 font-medium">
              {{ c }}
            </div>
          </div>

          <div v-else class="ml-8 text-gray-700 font-medium">
            Non spécifié
          </div>
        </div>
      </div>


      <div class="mt-6">
        <ChuttableSidebar :chuttableStatus="chuttableStatus" @markChuttable="markChuttable"
          @markNonChuttable="markNonChuttable" @showDetails="showModal" />
      </div>
      <!-- Modal Component -->
      <ChuttableModal ref="traiteModal" :formData="formData" @confirm="handleModalConfirm" @close="closeTraiteModal" />
    </div>
  </div>
</template>
