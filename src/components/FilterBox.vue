<script setup lang="ts">
import { ref, watch } from "vue";

interface Filter {
  all: boolean;
  ground_quality: boolean,
}
const filters = ref<Filter>({
  all: true,
  ground_quality: false,
});

watch(filters, (newFilters) => {
  emit("filter-change-all-layer", newFilters);
  emit('filter-chage-ground-quality-layer', newFilters);
}, { deep: true });

</script>
<template>
  <div class="z-50">
    <div
      class="card w-auto bg-[#F8F5E9] mt-2"
      style="border: none;"
      :class="{
        'border-2 border-[#363a0F]': false
      }"
    >
      <div class="card-body p-4 flex flex-col gap-3">
        <h2 class="card-title text-base font-semibold mb-2 text-black text-center">
          Filtres
        </h2>

        <div
          class="form-control flex flex-row items-center justify-between border-b border-[#363a0F]/30 pb-1 gap-x-4">
          <span class="label-text text-black">Tous</span>
          <input type="checkbox" v-model="filters.all" class="toggle bg-[#363a0F] border-black ml-2" />
        </div>
        <div
          class="form-control flex flex-row items-center justify-between border-b border-[#363a0F]/30 pb-1 gap-x-4">
          <span class="label-text text-black">Qualité du sol</span>
          <input type="checkbox" v-model="filters.ground_quality" class="toggle bg-[#363a0F] border-black ml-2" />
        </div>
        <div
          class="form-control flex flex-row items-center justify-between border-b border-[#363a0F]/30 pb-1 gap-x-4">
          <span class="label-text text-black">Zone inondable</span>
          <input type="checkbox" v-model="filters.ground_quality" class="toggle bg-[#363a0F] border-black ml-2" />
        </div>
      </div>
    </div>
  </div>
</template>
