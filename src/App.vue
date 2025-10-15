<template>
  <div id="app" class="flex flex-col h-screen font-sans">
    <!-- Navbar -->
    <div class="navbar bg-neutral-content shadow-sm">
      <a class="btn btn-ghost text-xl">
        <img :src="Logo" alt="CHUTT Logo" class="h-12 w-auto" />
      </a>
    </div>

    <!-- Map Section -->
    <div class="flex-1 relative w-full">
      <MapView />
    </div>
  </div>
</template>

<script setup>
import MapView from "./components/MapView.vue";
import Logo from './assets/images/logo_.png'; 
</script>


