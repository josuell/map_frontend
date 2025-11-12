declare module '@watergis/maplibre-gl-terradraw' {
  import { IControl } from 'maplibre-gl';
  
  export interface TerraDraw extends IControl {
    new (options?: {
      modes?: string[];
      open?: boolean;
      [key: string]: any;
    }): TerraDraw;
  }

  const MaplibreTerradrawControl: TerraDraw;
  export default MaplibreTerradrawControl;
}