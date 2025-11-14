import { ref } from "vue";

import { Home, Building2, MapPin } from 'lucide-vue-next'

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
export const idBuilding = ref<number>(null);
export const buildingDetails = [
  {
    label: 'Batiment chuttable',
    icon: Building2,
    color: 'text-orange-700',
    value: null,
  },
  {
    label: 'Qualité du sol',
    icon: Home,
    color: 'text-amber-700',
    value: soilQuality|| null,
  },
  {
    label: 'Toiture',
    icon: Building2,
    color: 'text-purple-700',
    value: roofing|| null,
  },
  {
    label: "Nombre d'étages",
    icon: Building2,
    color: 'text-green-700',
    value: floorsNumber || null,
  },
  {
    label: 'Adresse',
    icon: Building2,
    color: 'text-orange-700',
    value: null,
  },
  {
    label: 'Emprise au sol',
    icon: Building2,
    color: 'text-orange-700',
    value: null,
  },
]

