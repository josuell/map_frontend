import { ref } from "vue";

export const isDrawerOpen = ref(false);
export const soilQuality = ref<string>("Inconnu");
export const floodZone = ref<string>("");
export const chuttableStatus = ref<{
  treated: boolean;
  data: any | null;
  loading: boolean;
  error: string | null;
}>({
  treated: false,
  data: null,
  loading: false,
  error: null
});
export const currentParcelleId = ref<string | number | null>(null);
export const roofing = ref<string>("");
export const floorsNumber = ref<number>("");
export const idBuilding = ref<number>("");
