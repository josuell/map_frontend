<template>
  <li>
    <details>
      <summary class="flex items-center justify-between bg-[#e3d7a7]">
        <span class="flex items-center gap-2">
          <component :is="icon" class="w-1 h-1" />
          <span>{{ label }}</span>
        </span>
      </summary>
      <ul class="ml-6">
        <li>
          <a class="text-black hover:bg-neutral-300">
            {{ value }}
          </a>
        </li>
      </ul>
    </details>
  </li>
</template>

<script setup lang="ts">

defineProps<{
  label: string;
  icon: any;
  value: string | number;
}>();
</script>
