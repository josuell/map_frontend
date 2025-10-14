<template>
  <div id="app">
    <nav class="navbar">
      <h1>CHUTT</h1>
      <ul class="nav-links">
        <li><a href="#"></a></li>
        <li><a href="#"></a></li>
        <li><a href="#"></a></li>
      </ul>
    </nav>

    <div class="map-section">
      <MapView />
    </div>
  </div>
</template>

<script setup>
import MapView from "./components/MapView.vue";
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

.navbar {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #1976d2;
  color: white;
  padding: 10px 20px;
}

.map-section {
  flex-grow: 1;
  position: relative;
  width: 100%;
}
</style>
