import maplibregl, { Map } from "maplibre-gl";
import type { Ref } from "vue";
import type { InitMapOptions, UrbanLayer } from "@/types/maps";

let hoveredFeatureId: Ref<string | number | null> | null = null;
let mapInstance: Map | null = null;


export function initMap({
  container,
  maps,
  currentStyle,
  batiLayerUrl,
  onLoaded,
}: InitMapOptions): Map {
  const styleObj = maps.find((s) => s.id === currentStyle);
  if (!styleObj) throw new Error("Invalid style ID");

  const map = new maplibregl.Map({
    container,
    style: styleObj.source,
    center: [5.4, 43.3],
    zoom: 13,
    maxZoom: 19,
    minZoom: 8,
    maxBounds: [
      [5.11, 43.17],
      [5.55, 43.45],
    ],
  });

  map.on("load", () => {
    addBatiLayer(map, batiLayerUrl);
    onLoaded?.(map);
  });

  mapInstance = map;
  return map;
}

export function addBatiLayer(map: Map, batiLayer: string) {
  if (!map.style || !map.isStyleLoaded?.()) {
    map.once("styledata", () => setTimeout(() => addBatiLayer(map, batiLayer), 50));
    return;
  }

  if (!map.getSource("bati_marseille_layer")) {
    map.addSource("bati_marseille_layer", {
      type: "vector",
      tiles: [batiLayer],
      minzoom: 8,
      maxzoom: 18,
    });
  }

  if (!map.getLayer("batiments-fill")) {
    map.addLayer({
      id: "batiments-fill",
      type: "fill",
      source: "bati_marseille_layer",
      "source-layer": "bati_marseille_layer",
      paint: {
        "fill-color": [
          "case",
          ["boolean", ["feature-state", "hover"], false],
          "#FFC107",
          "#088",
        ],
        "fill-opacity": [
          "case",
          ["boolean", ["feature-state", "hover"], false],
          0.6,
          0.4,
        ],
      },
    });
  }

  if (!map.getLayer("batiments-line")) {
    map.addLayer({
      id: "batiments-line",
      type: "line",
      source: "bati_marseille_layer",
      "source-layer": "bati_marseille_layer",
      paint: {
        "line-color": "#088",
        "line-width": 2,
      },
    });
  }

  handleHoverEvent(map);
}

export function handleHoverEvent(map: Map) {
  try {
    map.off("mousemove", "batiments-fill");
    map.off("mouseleave", "batiments-fill");
  } catch {
    // ignore
  }

  map.on("mousemove", "batiments-fill", (e) => {
    if (!e.features?.length) return;
    const feature = e.features[0];
    const fid =
      feature.id ??
      feature.properties?.id ??
      feature.properties?.fid ??
      feature.properties?.pk;
    if (fid == null) return;

    if (hoveredFeatureId?.value != null && hoveredFeatureId.value !== fid) {
      map.setFeatureState(
        {
          source: "bati_marseille_layer",
          sourceLayer: "bati_marseille_layer",
          id: hoveredFeatureId.value,
        },
        { hover: false }
      );
    }

    hoveredFeatureId!.value = fid;
    map.setFeatureState(
      {
        source: "bati_marseille_layer",
        sourceLayer: "bati_marseille_layer",
        id: fid,
      },
      { hover: true }
    );

    map.getCanvas().style.cursor = "pointer";
  });

  map.on("mouseleave", "batiments-fill", () => {
    if (hoveredFeatureId?.value != null) {
      map.setFeatureState(
        {
          source: "bati_marseille_layer",
          sourceLayer: "bati_marseille_layer",
          id: hoveredFeatureId.value,
        },
        { hover: false }
      );
    }
    hoveredFeatureId!.value = null;
    map.getCanvas().style.cursor = "";
  });

  map.on("click", "batiments-fill", (e) => {
    console.log("Bâtiment cliqé", e);
    console.log("feature properties:", e.features[0].properties);
    let properties = e.features[0].properties;
    document.getElementById("my-drawer-3")!.checked = true;
    const soilQuality = document.getElementById("soil-quality")!;
    soilQuality.textContent = properties['argiles_alea'];
  });
}

export async function showUrbanLayers(map: Map, layer: UrbanLayer) {
  if (layer.visible) {
    if (!map.getSource(layer.sourceName)) {
      map.addSource(layer.sourceName, layer.source);
    }

    if (!map.getLayer(layer.layerName)) {
      map.addLayer({
        id: layer.layerName,
        type: layer.layerType as any,
        source: layer.sourceName,
        layout: { visibility: "visible" },
        paint: layer.paint as any,
      });
    } else {
      map.setLayoutProperty(layer.layerName, "visibility", "visible");
    }
  } else {
    if (map.getLayer(layer.layerName)) {
      map.setLayoutProperty(layer.layerName, "visibility", "none");
    }
  }
}
