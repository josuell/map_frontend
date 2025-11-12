<script setup>
import { ChevronDown } from 'lucide-vue-next'

// Props
const props = defineProps({
  chuttableStatus: {
    type: Object,
    required: true,
  },
})

// Emits
const emit = defineEmits(['markChuttable', 'markNonChuttable', 'showDetails'])

// Handlers
const handleMarkChuttable = () => {
  emit('markChuttable')
}

const handleMarkNonChuttable = () => {
  emit('markNonChuttable')
}

const handleShowDetails = () => {
  emit('showDetails')
}
</script>

<template>
  <li>
    <details>
      <summary class="flex items-center justify-between bg-[#e3d7a7]">
        <span class="flex items-center gap-2"> CHUTTABLE </span>
        <ChevronDown class="w-4 h-4" />
      </summary>
      <div class="ml-6 mt-2">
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
              @click="handleMarkChuttable"
            >
              Rendre Chuttable
            </span>
            <span
              class="btn btn-xs flex-1 bg-neutral-300 text-black hover:bg-neutral-400 whitespace-nowrap"
              @click="handleMarkNonChuttable"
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
          <span class="flex flex-col green-50" v-if="chuttableStatus.data?.chuttable">
            <strong>Batiment Chuttable</strong>
          </span>
          <span class="flex flex-col green-50" v-else>
            <strong>Batiment Non Chuttable</strong>
          </span>
          <div class="flex gap-2 w-full">
            <button
              class="btn btn-sm bg-neutral-300 text-black hover:bg-neutral-400 mt-2"
              @click="handleShowDetails"
            >
              Voir détails
            </button>
            <button
              v-if="chuttableStatus.data.chuttable"
              class="btn btn-sm bg-neutral-300 text-black hover:bg-neutral-400 mt-2"
              @click="handleMarkNonChuttable"
            >
              Rendre non Chuttable
            </button>
          </div>
        </div>
      </div>
    </details>
  </li>
</template>
