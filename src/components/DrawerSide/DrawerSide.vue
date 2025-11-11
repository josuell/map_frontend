
 
 <template>
    <!-- Drawer side -->
  <div class="drawer-side">
    <label for="my-drawer-3" aria-label="close sidebar" class="drawer-overlay"></label>
    <ul class="menu bg-neutral-content min-h-full w-80 p-4 text-black">
      <!-- Logo -->
      <li>
        <a class="btn btn-ghost text-xl justify-start">
          <img :src="Logo" alt="CHUTT Logo" class="h-auto w-40" />
        </a>
      </li>
      <br />
      <!-- Collapsible Item 1 -->
      <li>
        <details>
          <summary class="flex items-center justify-between">
            <span class="flex items-center gap-2">
              <Home class="w-5 h-5" />
              <span>Home</span>
            </span>
            <ChevronDown class="w-4 h-4" />
          </summary>
          <ul class="ml-8">
            <li><a class="text-black hover:bg-neutral-300">Sub-item 1</a></li>
            <li><a class="text-black hover:bg-neutral-300">Sub-item 2</a></li>
          </ul>
        </details>
      </li>

      <!-- Collapsible Item 2 -->
      <li>
        <details>
          <summary class="flex items-center justify-between">
            <span class="flex items-center gap-2">
              <Building2 class="w-5 h-5" />
              <span>Buildings</span>
            </span>
            <ChevronDown class="w-4 h-4" />
          </summary>
          <ul class="ml-8">
            <li><a class="text-black hover:bg-neutral-300">High Buildings</a></li>
            <li><a class="text-black hover:bg-neutral-300">Recent Updates</a></li>
          </ul>
        </details>
      </li>

      <!-- Collapsible Item 3 -->
      <li>
        <details>
          <summary class="flex items-center justify-between">
            <span class="flex items-center gap-2">
              <MapPin class="w-5 h-5" />
              <span>Map Tools</span>
            </span>
            <ChevronDown class="w-4 h-4" />
          </summary>
          <ul class="ml-8">
            <li><a class="text-black hover:bg-neutral-300">Draw Area</a></li>
            <li><a class="text-black hover:bg-neutral-300">Measure Distance</a></li>
          </ul>
        </details>
      </li>
    </ul>
  </div>
 </template>