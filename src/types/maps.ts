import type { StyleSpecification } from "maplibre-gl";
import { Map } from "maplibre-gl";

export interface InitMapOptions {
  container: HTMLElement;
  maps: MapStyle[];
  currentStyle: string;
  batiLayerUrl: string;
  onLoaded?: (map: Map) => void;
}

export interface MapStyle {
  id: string;
  label: string;
  thumbnail: string;
  source: StyleSpecification;
}

export interface UrbanLayer {
  name: string;
  visible: boolean;
  layerName: string;
  sourceName: string;
  layerType: string;
  source: StyleSpecification;
  paint?: Record<string, unknown>;
}

export type LayersRecord = Record<string, UrbanLayer>;
