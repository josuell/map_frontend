import osmThumbnail from '@/assets/images/osm_thumbnail.png';
import ignPlanThumbnail from '@/assets/images/ign_plan_thumbnail.png';
import ignOrthoThumbnail from '@/assets/images/ign_ortho_thumbnail.png';
import type { Basemap } from '@/types/basemap';

/**
 * Available map styles with their configurations.
 * Each map style includes an ID, label, thumbnail, and Mapbox GL source configuration.
 * These configurations can be used to switch between different map styles in the application.
 */
const osm : Basemap = {
  id: "osm",
  label: "OpenStreetMap",
  thumbnail:osmThumbnail,
  source: {
    version: 8,
    glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
    sources: {
      "osm-tiles": {
        type: "raster",
        tiles: [
          "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
          "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
          "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
        ],
        tileSize: 256,
        attribution: "© OpenStreetMap contributors",
      },
    },
    layers: [
      {
        id: "osm-tiles",
        type: "raster",
        source: "osm-tiles",
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  },
};

const ignPlan : Basemap = {
  id: "ign-plan",
  label: "IGN Plan",
  thumbnail: ignPlanThumbnail,
  source: {
    version: 8,
    glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
    sources: {
      "ign-plan-tiles": {
        type: "raster",
        tiles: [
          "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/png",
        ],
        tileSize: 256,
        attribution: "© IGN - Geoportail France",
      },
    },
    layers: [
      {
        id: "ign-plan-tiles",
        type: "raster",
        source: "ign-plan-tiles",
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  },
};

const ignOrtho : Basemap = {
  id: "ign-ortho",
  label: "IGN Ortho",
  thumbnail:ignOrthoThumbnail,
  source: {
    version: 8,
    glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
    sources: {
      "ign-ortho-tiles": {
        type: "raster",
        tiles: [
          "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg",
        ],
        tileSize: 256,
        attribution: "© IGN - Ortho France",
      },
    },
    layers: [
      {
        id: "ign-ortho-tiles",
        type: "raster",
        source: "ign-ortho-tiles",
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  },
};


export const maps = [osm, ignPlan, ignOrtho];
