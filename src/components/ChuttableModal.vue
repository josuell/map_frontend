<script setup>
import { ref } from 'vue'

// Props
const props = defineProps({
  formData: {
    type: Object,
    required: true,
  },
})

// Emits
const emit = defineEmits(['confirm', 'close'])

// Modal ref
const modalRef = ref(null)

// Methods exposed to parent via defineExpose
const showModal = () => {
  modalRef.value?.showModal()
}

const closeModal = () => {
  modalRef.value?.close()
}

// Expose methods so parent can call them
defineExpose({
  showModal,
  closeModal,
})

// Handlers
const handleConfirm = () => {
  emit('confirm')
}

const handleClose = () => {
  emit('close')
}
</script>

<template>
  <dialog ref="modalRef" class="modal">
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
        <!-- Ligne de séparation visuelle -->
        <div class="w-full h-[1px] bg-neutral-300 my-2"></div>
        <button class="btn btn-sm" @click="handleConfirm">
          Rendre chuttable & Enregistrer
        </button>
        <button class="btn btn-sm bg-[#bca646]/80" @click="handleClose">Fermer</button>
      </div>
    </div>
  </dialog>
</template>
