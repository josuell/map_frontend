// Shared types for map styles and urban layers
export interface MapStyle {
  id: string;
  label: string;
  thumbnail: string;
  source: any;
}

export interface UrbanLayer {
  name: string;
  visible: boolean;
  layerName: string;
  sourceName: string;
  layerType: string;
  source: any;
  paint?: Record<string, unknown>;
}

export type LayersRecord = Record<string, UrbanLayer>;
