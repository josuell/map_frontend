<script setup>
import { ref } from 'vue'
import MapView from './components/MapView.vue'
import Logo from './assets/images/logo_.png'
import { isDrawerOpen, soilQuality, floodZone, chuttableStatus, currentParcelleId } from '@/stores'

const traiteModal = ref(null)

// Variables réactives pour le formulaire
const formData = ref({
  chuttable: false,
  sdp_brut: ['', ''],
  sdp_minus_25: ['', ''],
  shab: ['', ''],
  stationnement: ['', ''],
})

const confirmTraite = async () => {
  try {
    // Vérifier si le bâtiment est déjà traité
    const isAlreadyTreated = chuttableStatus.value.data && !chuttableStatus.value.data.notTreated
    const chuttableId = chuttableStatus.value.data?.id

    // Choisir la méthode et l'URL en fonction du statut
    const method = isAlreadyTreated ? 'PUT' : 'POST'
    const url = isAlreadyTreated
      ? `http://localhost:8000/chuttable-crud/chuttables/${chuttableId}/`
      : 'http://localhost:8000/chuttable-crud/chuttables/'

    const body = isAlreadyTreated
      ? {
          chuttable: formData.value.chuttable,
          sdp_brut: formData.value.sdp_brut,
          sdp_minus_25: formData.value.sdp_minus_25,
          shab: formData.value.shab,
          stationnement: formData.value.stationnement,
        }
      : {
          id: currentParcelleId.value,
          chuttable: formData.value.chuttable,
          sdp_brut: formData.value.sdp_brut,
          sdp_minus_25: formData.value.sdp_minus_25,
          shab: formData.value.shab,
          stationnement: formData.value.stationnement,
        }

    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (response.ok) {
      const result = await response.json()
      console.log('Données enregistrées avec succès:', result)
      // Mettre à jour le statut chuttable
      chuttableStatus.value = {
        treated: true,
        data: result,
        loading: false,
        error: null,
      }
      traiteModal.value?.close()
    } else {
      console.error("Erreur lors de l'enregistrement:", response.statusText)
    }
  } catch (error) {
    console.error('Erreur réseau:', error)
  } finally {
    traiteModal.value?.close()
  }
}

const showModal = () => {
  // Ouvre le modal DaisyUI
  traiteModal.value?.showModal()
}

const closeTraiteModal = () => {
  traiteModal.value?.close()
}

const markChuttable = () => {
  formData.value.chuttable = true
  console.log('Site marqué comme chuttable')
}

const markNonChuttable = async () => {
  try {
    // Vérifier si le bâtiment est déjà traité
    const isAlreadyTreated = chuttableStatus.value.data && !chuttableStatus.value.data.notTreated
    const chuttableId = chuttableStatus.value.data?.id

    // Choisir la méthode et l'URL en fonction du statut
    const method = isAlreadyTreated ? 'PUT' : 'POST'
    const url = isAlreadyTreated
      ? `http://localhost:8000/chuttable-crud/chuttables/${chuttableId}/`
      : 'http://localhost:8000/chuttable-crud/chuttables/'

    const body = isAlreadyTreated
      ? {
          chuttable: false,
          sdp_brut: chuttableStatus.value.data.sdp_brut || formData.value.sdp_brut,
          sdp_minus_25: chuttableStatus.value.data.sdp_minus_25 || formData.value.sdp_minus_25,
          shab: chuttableStatus.value.data.shab || formData.value.shab,
          stationnement: chuttableStatus.value.data.stationnement || formData.value.stationnement,
        }
      : {
          id: currentParcelleId.value,
          chuttable: false,
          sdp_brut: formData.value.sdp_brut,
          sdp_minus_25: formData.value.sdp_minus_25,
          shab: formData.value.shab,
          stationnement: formData.value.stationnement,
        }

    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (response.ok) {
      const result = await response.json()
      console.log('Bâtiment marqué comme non chuttable:', result)
      // Mettre à jour le statut chuttable
      chuttableStatus.value = {
        treated: true,
        data: result,
        loading: false,
        error: null,
      }
      traiteModal.value?.close()
    } else {
      console.error("Erreur lors de la mise à jour:", response)
    }
  } catch (error) {
    console.error('Erreur réseau:', error)
  }
  finally{
    traiteModal.value?.close()
    
  }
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
              <span class="flex items-center gap-2"> CHUTTABLE </span>
              <ChevronDown class="w-4 h-4" />
            </summary>
            <div class="ml-6 mt-2">
              <!-- Loading state -->

              <!-- Not treated status (notTreated: true) -->
              <div v-if="chuttableStatus.data?.notTreated" class="p-2 space-y-2">
                <div class="badge badge-warning gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    class="inline-block w-4 h-4 stroke-current"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    ></path>
                  </svg>
                  Pas encore définie
                </div>
                <p class="text-sm text-gray-600">Ce bâtiment n'a pas encore été traité</p>
                <div class="flex gap-2 w-full">
                  <span
                    class="btn btn-xs flex-1 bg-neutral-300 text-black hover:bg-neutral-400 whitespace-nowrap"
                    @click="
                      {
                        markChuttable();
                        showModal()
                      }
                    "
                  >
                    Rendre Chuttable
                  </span>
                  <span
                    class="btn btn-xs flex-1 bg-neutral-300 text-black hover:bg-neutral-400 whitespace-nowrap"
                    @click="markNonChuttable"
                  >
                    Rendre Non Chuttable
                  </span>
                </div>
              </div>

              <!-- Treated status (notTreated: false or undefined) -->
              <div v-if="chuttableStatus.data && !chuttableStatus.data.notTreated" class="p-2">
                <div class="badge badge-success gap-2 mb-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    class="inline-block w-4 h-4 stroke-current"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  Traité
                </div>
                <span
                  class="flex flex-col green-50"
                  v-if="chuttableStatus.data?.chuttable"
                >
                  <strong>Batiment Chuttable</strong>
                </span>
                <span
                  class="flex flex-col green-50"
                  v-else="chuttableStatus.data?.chuttable"
                >
                  <strong>Batiment Non Chuttable</strong>
                </span>
                <div class="flex gap-2 w-full">
                  <button
                    class="btn btn-sm bg-neutral-300 text-black hover:bg-neutral-400 mt-2"
                    @click="showModal"
                  >
                    Voir détails
                  </button>
                  <button
                    v-if="chuttableStatus.data.chuttable"
                    class="btn btn-sm bg-neutral-300 text-black hover:bg-neutral-400 mt-2"
                    @click="markNonChuttable"
                  >
                    Rendre non Chuttable
                  </button>
                  
                </div>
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
                    v-model="formData.sdp_brut[0]"
                    type="text"
                    placeholder="-"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    v-model="formData.sdp_brut[1]"
                    type="text"
                    placeholder="-"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
              </tr>

              <tr class="bg-[#e4d69a]/60 text-black">
                <td class="py-2 px-4 font-semibold">SDP (-25%)</td>
                <td class="py-2 px-4">
                  <input
                    v-model="formData.sdp_minus_25[0]"
                    type="text"
                    placeholder="—"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    v-model="formData.sdp_minus_25[1]"
                    type="text"
                    placeholder="-"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
              </tr>

              <tr class="bg-[#bca646]/80 text-black">
                <td class="py-2 px-4 font-semibold">SHAB</td>
                <td class="py-2 px-4">
                  <input
                    v-model="formData.shab[0]"
                    type="text"
                    placeholder="—"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    v-model="formData.shab[1]"
                    type="text"
                    placeholder="-"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
              </tr>

              <tr class="bg-[#e4d69a]/60 text-black">
                <td class="py-2 px-4 font-semibold">Stationnement</td>
                <td class="py-2 px-4">
                  <input
                    v-model="formData.stationnement[0]"
                    type="text"
                    placeholder="-"
                    class="input input-bordered w-full max-w-xs bg-white"
                  />
                </td>
                <td class="py-2 px-4">
                  <input
                    v-model="formData.stationnement[1]"
                    type="text"
                    placeholder="-"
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

          <!-- Ligne de séparation visuelle -->
          <div class="w-full h-[1px] bg-neutral-300 my-2"></div>
          <button class="btn btn-sm" @click="confirmTraite">Rendre chuttable & Enregistrer</button>
          <button class="btn btn-sm bg-[#bca646]/80" @click="closeTraiteModal">Fermer</button>
        </div>
      </div>
    </dialog>
  </div>
</template>
