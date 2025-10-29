import type { StyleSpecification } from "maplibre-gl";

export interface Basemap {
  id: string;
  label: string;
  thumbnail: string;
  source: StyleSpecification;
}
