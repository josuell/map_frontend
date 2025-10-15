<template>
  <div id="app">
    <div className="navbar bg-base-100 shadow-sm">
    <a className="btn btn-ghost text-xl">
    <img :src="Logo" alt="CHUTT Logo" class="h-2 w-auto" />
  </a>
</div>
    <div class="map-section">
      <MapView />
    </div>
  </div>
</template>

<script setup>
import MapView from "./components/MapView.vue";
import Logo from './assets/images/logo_.png'; 
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: Arial, sans-serif;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.map-section {
  flex-grow: 1;
  position: relative;
  width: 100%;
}
</style>
