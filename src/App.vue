<script setup>
import { ref } from 'vue'
import MapView from './components/MapView.vue'
import Logo from './assets/images/logo_.png'
import { isDrawerOpen, soilQuality, floodZone, chuttableStatus, currentParcelleId } from '@/stores'

const traiteModal = ref(null)

const confirmTraite = () => {
  // 🔧 Logique quand on confirme le "Traité"
  console.log('Élément marqué comme traité')
  // Le modal se fermera automatiquement avec method="dialog"
}

const showModal = () => {
  // Ouvre le modal DaisyUI
  traiteModal.value?.showModal()
}

const closeModal = () => {
  traiteModal.value?.close()
}

const closeTraiteModal = () => {
  traiteModal.value?.close()
}

const markChuttable = () => {
  console.log('Site marqué comme chuttable')
  traiteModal.value?.close()
}

const markNonChuttable = () => {
  console.log('Site marqué comme non chuttable')
  traiteModal.value?.close()
}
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
        <li>
          <details>
            <summary class="flex items-center justify-between bg-[#e3d7a7]">
              <span class="flex items-center gap-2">
                <span>CHUTTABLE</span>
              </span>
              <ChevronDown class="w-4 h-4" />
            </summary>
            <div class="ml-6 mt-2">
              <!-- Loading state -->
              <div v-if="chuttableStatus.loading" class="flex items-center gap-2 p-2">
                <span class="loading loading-spinner loading-sm"></span>
                <span class="text-sm">Vérification en cours...</span>
              </div>

              <!-- Error state -->
              <div v-else-if="chuttableStatus.error" class="alert alert-error p-2 text-sm">
                <span>{{ chuttableStatus.error }}</span>
              </div>

              <!-- Treated status -->
              <div v-else-if="chuttableStatus.treated" class="p-2">
                <div class="badge badge-success gap-2 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="inline-block w-4 h-4 stroke-current">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  Traité
                </div>
                <div class="text-sm space-y-1">
                  <p v-if="chuttableStatus.data?.is_chuttable !== undefined">
                    <strong>Chuttable:</strong> {{ chuttableStatus.data.is_chuttable ? 'Oui' : 'Non' }}
                  </p>
                  <p v-if="chuttableStatus.data?.created_at">
                    <strong>Date:</strong> {{ new Date(chuttableStatus.data.created_at).toLocaleDateString('fr-FR') }}
                  </p>
                </div>
                <button
                  class="btn btn-sm bg-neutral-300 text-black hover:bg-neutral-400 mt-2"
                  @click="showModal"
                >
                  Voir détails
                </button>
              </div>

              <!-- Not treated status -->
              <div v-else class="p-2 space-y-2">
                <div class="badge badge-warning gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="inline-block w-4 h-4 stroke-current">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                  </svg>
                  Non traité
                </div>
                <p class="text-sm text-gray-600">Cette parcelle n'a pas encore été évaluée.</p>
                <button
                  class="btn btn-sm bg-neutral-300 text-black hover:bg-neutral-400"
                  @click="showModal"
                >
                  Évaluer
                </button>
              </div>
            </div>
          </details>
        </li>
      </ul>
    </div>
    <!-- Modal -->
    <dialog ref="traiteModal" class="modal">
      <div class="modal-box max-w-3xl bg-[#f9f9f5]">
        <h3 class="font-bold text-lg mb-4 text-[#7b6f2e]">Tableau capacitaire / site</h3>

        <!-- Tableau -->
        <div class="overflow-x-auto">
          <table class="table w-full border-collapse">
            <thead>
              <tr class="bg-[#3d3a18] text-white text-sm">
                <th class="py-2 px-4"></th>
                <th class="py-2 px-4 text-center">Existant</th>
                <th class="py-2 px-4 text-center">Étude volumétrique réglementaire</th>
              </tr>
            </thead>
            <tbody>
              <tr class="bg-[#bca646]/80 text-black">
                <td class="py-2 px-4 font-semibold">SDP BRUT</td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="4260m² de commerce"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="5600m² supplémentaires"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
              </tr>

              <tr class="bg-[#e4d69a]/60 text-black">
                <td class="py-2 px-4 font-semibold">SDP (-25%)</td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="—"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="4200m² supplémentaires"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
              </tr>

              <tr class="bg-[#bca646]/80 text-black">
                <td class="py-2 px-4 font-semibold">SHAB</td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="—"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="3900m² supplémentaires"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
              </tr>

              <tr class="bg-[#e4d69a]/60 text-black">
                <td class="py-2 px-4 font-semibold">Stationnement</td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="249 places existantes"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    type="text"
                    placeholder="Environ 210 places nécessaires..."
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Actions -->
        <div class="modal-action flex flex-wrap justify-end gap-2 mt-4">
          <!-- Actions principales -->
          <button class="btn btn-sm" @click="confirmTraite">Enregistrer</button>
          <button class="btn btn-sm btn-outline" @click="closeTraiteModal">Fermer</button>

          <!-- Ligne de séparation visuelle -->
          <div class="w-full h-[1px] bg-neutral-300 my-2"></div>

          <!-- Nouveaux boutons -->
          <button
            class="btn btn-sm bg-[#bca646] text-white hover:bg-[#a8923f]"
            @click="markChuttable"
          >
            Ce site est chuttable
          </button>

          <button
            class="btn btn-sm bg-[#7b6f2e] text-white hover:bg-[#6a5e27]"
            @click="markNonChuttable"
          >
            Déclaré non chuttable
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>
