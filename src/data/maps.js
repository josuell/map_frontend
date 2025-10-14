const osm = {
  id: "osm",
  label: "OpenStreetMap",
  thumbnail:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Openstreetmap_logo.svg/128px-Openstreetmap_logo.svg.png",
  source: {
    version: 8,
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

const ignPlan = {
  id: "ign-plan",
  label: "IGN Plan",
  thumbnail:
    "https://upload.wikimedia.org/wikipedia/commons/a/a0/IGN_logo_2012.svg",
  source: {
    version: 8,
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

const ignOrtho = {
  id: "ign-ortho",
  label: "IGN Ortho",
  thumbnail:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Aerial_photography_example.jpg/160px-Aerial_photography_example.jpg",
  source: {
    version: 8,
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
