<script setup>
import MapView from "./components/MapView.vue";
import Logo from './assets/images/logo_.png';
</script>

<template>
  <!-- Drawer wrapper (no lg:drawer-open) -->
  <div class="drawer h-screen">
    <!-- Drawer toggle -->
    <input id="my-drawer-3" type="checkbox" class="drawer-toggle" />

    <!-- Drawer content -->
    <div class="drawer-content flex flex-col">
      <!-- Navbar -->
      <div class="navbar bg-neutral-content shadow-sm">

        <div class="flex-1">
          <a class="btn btn-ghost text-xl">
            <img :src="Logo" alt="CHUTT Logo" class="h-12 w-auto" />
          </a>
        </div>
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
            class="w-full flex justify-center items-center hover:bg-transparent active:bg-transparent focus:bg-transparent">
            <img :src="Logo" alt="CHUTT Logo" class="h-auto w-75" />
          </a>
        </li>
        <br />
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
              <li><a class="text-black hover:bg-neutral-300">Type : valeur</a></li>
              <li><a class="text-black hover:bg-neutral-300">Sub-item 2</a></li>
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
              <li><a class="text-black hover:bg-neutral-300">Type : </a></li>
              <li><a class="text-black hover:bg-neutral-300">Recent Updates</a></li>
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
      </ul>
    </div>
  </div>
</template>
