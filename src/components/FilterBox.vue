<script setup lang="ts">
import { ref, watch } from "vue";
import { isFilterOpen, isMenuOpen, isDrawerOpen } from '@/stores';
import { FilterIcon, CloseIcon } from "@/assets/icons";
import type { Filters } from "@/types";


const filters = ref<Filters>({
    floodZone: { yes: true, no: true },
    ground_quality: { strong: true, mean: true },
});

const emit = defineEmits([
    "filter-change-all-layer",
    "filter-chage-ground-quality-layer",
]);

function toggleFilter() {
    isFilterOpen.value = !isFilterOpen.value;
    isMenuOpen.value = false;
    isDrawerOpen.value = false;
}

watch(filters, (newFilters) => {
    emit("filter-change-all-layer", newFilters);
    //emit('filter-chage-ground-quality-layer', newFilters);
}, { deep: true });

</script>
<template>
    <div class="relative z-50 flex items-start">

       <button @click="toggleFilter"
            class="btn btn-square btn-ghost bg-[#3a3f0a] text-white hover:bg-[#6F5D16] transition-all shadow-md z-[60] relative group">

            <FilterIcon v-if="!isFilterOpen" />
            <CloseIcon v-else />

            <span class="
                absolute right-full top-1/2 -translate-y-1/2
                mr-2 px-3 py-1
                bg-gray-800 text-white text-sm font-medium
                rounded-lg shadow-md whitespace-nowrap
                opacity-0 group-hover:opacity-100
                transition-opacity duration-300 pointer-events-none z-50
            ">
                Filtres
            </span>
        </button>

        <div v-show="isFilterOpen"
            class="card bg-[#F8F5E9] shadow-md absolute right-full mr-2 z-[50] whitespace-nowrap w-fit">
            <div class="card-body p-4 flex flex-col gap-3">
                <h2 class="card-title text-base font-semibold mb-2 text-black w-full justify-center">
                    Filtres
                </h2>
                <div class="form-control flex flex-col gap-2 border-b border-[#363a0F]/30 pb-2">
                    <h3 class="text-sm font-medium text-black w-full text-center">Zone inondable</h3>
                    <div class="flex flex-row items-center justify-between gap-x-4">
                        <span class="label-text text-black">Oui</span>
                        <input type="checkbox" v-model="filters.floodZone.yes"
                            class="toggle bg-[#363a0F] border-black ml-2" />
                    </div>
                    <div class="flex flex-row items-center justify-between gap-x-4">
                        <span class="label-text text-black">Non</span>
                        <input type="checkbox" v-model="filters.floodZone.no"
                            class="toggle bg-[#363a0F] border-black ml-2" />
                    </div>
                </div>

                <div class="form-control flex flex-col gap-2 border-b border-[#363a0F]/30 pb-2">
                    <h3 class="text-sm font-medium text-black w-full text-center">Qualité du sol</h3>
                    <div class="flex flex-row items-center justify-between gap-x-4">
                        <span class="label-text text-black">Aléa Fort</span>
                        <input type="checkbox" v-model="filters.ground_quality.strong"
                            class="toggle bg-[#363a0F] border-black ml-2" />
                    </div>
                    <div class="flex flex-row items-center justify-between gap-x-4">
                        <span class="label-text text-black">Aléa Moyen</span>
                        <input type="checkbox" v-model="filters.ground_quality.mean"
                            class="toggle bg-[#363a0F] border-black ml-2" />
                    </div>
                    <div class="flex flex-row items-center justify-between gap-x-4">
                        <span class="label-text text-black">Aléa Faible</span>
                        <input type="checkbox" v-model="filters.ground_quality.weak!"
                            class="toggle bg-[#363a0F] border-black ml-2" />
                    </div>
                </div>

                <div class="form-control flex flex-col gap-2 border-b border-[#363a0F]/30 pb-2">
                    <h3 class="text-sm font-medium text-black w-full text-center">Ville du 1/4 d'heure</h3>
                    <div class="flex flex-row items-center justify-between gap-x-4">
                        <span class="label-text text-black">Lycée</span>
                        <input type="checkbox" class="toggle bg-[#363a0F] border-black ml-2" />
                    </div>
                    <div class="flex flex-row items-center justify-between gap-x-4">
                        <span class="label-text text-black">Pharmacie</span>
                        <input type="checkbox" class="toggle bg-[#363a0F] border-black ml-2" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
