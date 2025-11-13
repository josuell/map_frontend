<script setup>
import MapView from './components/MapView.vue'
import DrawerSide from './components/DrawerSide/DrawerSide.vue'
import ChuttableModal from './components/ChuttableModal.vue'
import ChuttableSidebar from './components/ChuttableSidebar.vue'
import Logo from './assets/images/logo_.png'
import { isDrawerOpen } from '@/stores'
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

    <!-- Drawer Side Component -->
    <DrawerSide />
  </div>
</template>
