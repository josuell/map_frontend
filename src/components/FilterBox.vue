<script setup>
import { ref, watch } from "vue";

const filters = ref({
    all: true,
    ground_quality: false,
});

const emit = defineEmits([
    "filter-change-all-layer",
    "filter-chage-ground-quality-layer",
]);


watch(filters, (newFilters) => {
    emit("filter-change-all-layer", newFilters);
    emit('filter-chage-ground-quality-layer', newFilters);
}, { deep: true });


</script>

<template>
    <div class="card w-auto bg-[#F8F5E9] shadow-md border-2 border-[#363a0F]">
        <div class="card-body p-4 flex flex-col items-center">
            <h2 class="card-title text-base font-semibold mb-2 text-black pb-2">Filtres</h2>
            <div class="form-control flex flex-col gap-2">
                <label class="label cursor-pointer gap-2">
                    <span class="label-text text-black">Tous</span>
                </label>
                <input type="checkbox" v-model="filters.all" class="toggle bg-[#363a0F] border-black" />
            </div>

            <div class="form-control flex flex-col items-center gap-2">
                <h2 class="text-black">Contraintes</h2>
                <label class="label cursor-pointer gap-2">
                    <span class="label-text text-black">Qualité du sol</span>
                </label>
                <input type="checkbox" v-model="filters.ground_quality" class="toggle bg-[#363a0F] border-black" />
            </div>
        </div>
    </div>
</template>