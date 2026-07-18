"use client";

import mapboxgl, {
  type ExpressionSpecification,
  type GeoJSONSource,
  type Map as MapboxMap,
  type MapMouseEvent,
} from "mapbox-gl";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { clientEnv } from "@/config/env.client";
import type { MapPoint } from "@/features/map/types/map.types";
import { MapLocationPopup } from "./map-location-popup";
import { useAppStoreApi } from "@/store/app/app.provider";
import type { MapVisualization } from "@/store/app/map/map.types";
import { useTheme } from "@/store/theme/theme.provider";

const SOURCE_ID = "capture-locations";
const HEAT_SOURCE_ID = "capture-heat-locations";
const CLUSTER_LAYER_ID = "capture-clusters";
const CLUSTER_COUNT_LAYER_ID = "capture-cluster-count";
const POINT_LAYER_ID = "capture-points";
const HEAT_LAYER_ID = "capture-heat";
const DEFAULT_VIEWPORT = { latitude: 4.711, longitude: -74.0721, zoom: 10 };
const NAVIGATION_CONTROL_MIN_WIDTH = 640;

type MapLayerColors = {
  heat: ExpressionSpecification;
  point: string;
  pointForeground: string;
  pointStroke: string;
};

const MAP_LAYER_COLORS: Record<"dark" | "light", MapLayerColors> = {
  dark: {
    heat: [
      "interpolate",
      ["linear"],
      ["heatmap-density"],
      0,
      "rgba(124,58,237,0)",
      0.2,
      "#7c3aed",
      0.45,
      "#c084fc",
      0.7,
      "#fbbf24",
      1,
      "#fb7185",
    ],
    point: "#945AF2",
    pointForeground: "#0C0A10",
    pointStroke: "#21172F",
  },
  light: {
    heat: [
      "interpolate",
      ["linear"],
      ["heatmap-density"],
      0,
      "rgba(76,29,149,0)",
      0.2,
      "#4c1d95",
      0.45,
      "#7c3aed",
      0.7,
      "#f59e0b",
      1,
      "#ef4444",
    ],
    point: "#6b26d9",
    pointForeground: "#FFFFFF",
    pointStroke: "#F9FAFB",
  },
};

type CaptureRenderedFeature = {
  geometry: { coordinates: number[] };
  properties?: Record<string, unknown>;
};

interface CaptureMapProps {
  onMapUnavailable: () => void;
  onOpenDetail: (publicId: string) => void;
  onSelectPoint: (point: MapPoint | null) => void;
  organizationId: string;
  points: MapPoint[];
  selectedPoint: MapPoint | null;
  visualization: MapVisualization;
}

const toFeatureCollection = (points: MapPoint[]) => ({
  type: "FeatureCollection" as const,
  features: points.map((point) => ({
    type: "Feature" as const,
    geometry: {
      type: "Point" as const,
      coordinates: [point.longitude, point.latitude],
    },
    properties: { publicId: point.publicId },
  })),
});

const applyLayerTheme = (map: MapboxMap, theme: "dark" | "light") => {
  const colors = MAP_LAYER_COLORS[theme];

  if (map.getLayer(CLUSTER_LAYER_ID)) {
    map.setPaintProperty(CLUSTER_LAYER_ID, "circle-color", colors.point);
    map.setPaintProperty(CLUSTER_LAYER_ID, "circle-stroke-color", colors.pointStroke);
    map.setPaintProperty(CLUSTER_LAYER_ID, "circle-emissive-strength", 1);
  }
  if (map.getLayer(CLUSTER_COUNT_LAYER_ID)) {
    map.setPaintProperty(CLUSTER_COUNT_LAYER_ID, "text-color", colors.pointForeground);
    map.setPaintProperty(CLUSTER_COUNT_LAYER_ID, "text-emissive-strength", 1);
  }
  if (map.getLayer(POINT_LAYER_ID)) {
    map.setPaintProperty(POINT_LAYER_ID, "circle-color", colors.point);
    map.setPaintProperty(POINT_LAYER_ID, "circle-stroke-color", colors.pointStroke);
    map.setPaintProperty(POINT_LAYER_ID, "circle-emissive-strength", 1);
  }
  if (map.getLayer(HEAT_LAYER_ID)) {
    map.setPaintProperty(HEAT_LAYER_ID, "heatmap-color", colors.heat);
  }
};

const CaptureMap = ({
  onMapUnavailable,
  onOpenDetail,
  onSelectPoint,
  organizationId,
  points,
  selectedPoint,
  visualization,
}: CaptureMapProps) => {
  const t = useTranslations("map.accessibility");
  const { theme } = useTheme();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const initialTheme = useRef(theme);
  const initialViewport = useRef(DEFAULT_VIEWPORT);
  const restoredViewport = useRef(false);
  const appStore = useAppStoreApi();
  const [loaded, setLoaded] = useState(false);
  const [popupContainer, setPopupContainer] = useState<HTMLElement | null>(null);
  const pointsById = useRef(new Map<string, MapPoint>());
  const initialDataApplied = useRef(false);

  useEffect(() => {
    pointsById.current = new Map(points.map((point) => [point.publicId, point]));
  }, [points]);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    let disposed = false;
    let removeHydrationListener: undefined | (() => void);
    let cleanupMap = () => {};

    const initializeMap = () => {
      if (disposed || mapRef.current) return;

      const storedViewport = appStore.getState().mapViewportByOrganization[organizationId];
      initialViewport.current = storedViewport ?? DEFAULT_VIEWPORT;
      restoredViewport.current = Boolean(storedViewport);
      mapboxgl.accessToken = clientEnv.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
      const viewport = initialViewport.current;
      let map: MapboxMap;

      try {
        map = new mapboxgl.Map({
          center: [viewport.longitude, viewport.latitude],
          config: {
            basemap: {
              lightPreset: initialTheme.current === "dark" ? "night" : "day",
            },
          },
          container,
          cooperativeGestures: false,
          style: "mapbox://styles/mapbox/standard",
          zoom: viewport.zoom,
        });
      } catch {
        onMapUnavailable();
        return;
      }

      mapRef.current = map;
      const navigationControl = new mapboxgl.NavigationControl({ showCompass: false });
      let navigationControlAdded = false;
      const syncNavigationControl = () => {
        const shouldShow = container.clientWidth >= NAVIGATION_CONTROL_MIN_WIDTH;
        if (shouldShow && !navigationControlAdded) {
          map.addControl(navigationControl, "bottom-right");
          navigationControlAdded = true;
        } else if (!shouldShow && navigationControlAdded) {
          map.removeControl(navigationControl);
          navigationControlAdded = false;
        }
      };
      syncNavigationControl();

      const handleMoveEnd = () => {
        const center = map.getCenter();
        appStore.getState().setMapViewport({
          organizationId,
          viewport: {
            latitude: center.lat,
            longitude: center.lng,
            zoom: map.getZoom(),
          },
        });
      };
      const handleClusterClick = (event: MapMouseEvent) => {
        const feature = event.features?.[0] as unknown as CaptureRenderedFeature | undefined;
        const clusterId = feature?.properties?.cluster_id;
        if (typeof clusterId !== "number" || !feature) return;

        const source = map.getSource(SOURCE_ID) as GeoJSONSource;
        source.getClusterExpansionZoom(clusterId, (error, zoom) => {
          if (error || zoom == null) return;
          const coordinates = feature.geometry.coordinates;
          map.easeTo({
            center: [coordinates[0], coordinates[1]],
            duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350,
            zoom,
          });
        });
      };
      const handlePointClick = (event: MapMouseEvent) => {
        const feature = event.features?.[0] as unknown as CaptureRenderedFeature | undefined;
        const publicId = feature?.properties?.publicId;
        if (typeof publicId !== "string") return;
        onSelectPoint(pointsById.current.get(publicId) ?? null);
      };
      const showPointer = () => {
        map.getCanvas().style.cursor = "pointer";
      };
      const hidePointer = () => {
        map.getCanvas().style.cursor = "";
      };
      const handleLoad = () => {
        const colors = MAP_LAYER_COLORS[initialTheme.current];
        map.addSource(SOURCE_ID, {
          type: "geojson",
          data: toFeatureCollection([]),
          cluster: true,
          clusterMaxZoom: 14,
          clusterRadius: 44,
        });
        map.addSource(HEAT_SOURCE_ID, {
          type: "geojson",
          data: toFeatureCollection([]),
        });
        map.addLayer({
          id: HEAT_LAYER_ID,
          type: "heatmap",
          source: HEAT_SOURCE_ID,
          maxzoom: 24,
          slot: "top",
          layout: { visibility: "none" },
          paint: {
            "heatmap-color": colors.heat,
            "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 1, 14, 3, 22, 4],
            "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 12, 0.9, 18, 0.75, 22, 0.55],
            "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 10, 14, 42, 22, 64],
            "heatmap-weight": 1,
          },
        });
        map.addLayer({
          id: CLUSTER_LAYER_ID,
          type: "circle",
          source: SOURCE_ID,
          filter: ["has", "point_count"],
          paint: {
            "circle-color": colors.point,
            "circle-emissive-strength": 1,
            "circle-opacity": 1,
            "circle-radius": ["step", ["get", "point_count"], 17, 10, 21, 100, 26, 1000, 31],
            "circle-stroke-color": colors.pointStroke,
            "circle-stroke-width": 2.5,
          },
        });
        map.addLayer({
          id: CLUSTER_COUNT_LAYER_ID,
          type: "symbol",
          source: SOURCE_ID,
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["get", "point_count_abbreviated"],
            "text-font": ["DIN Offc Pro Bold", "Arial Unicode MS Bold"],
            "text-size": 12,
          },
          paint: {
            "text-color": colors.pointForeground,
            "text-emissive-strength": 1,
          },
        });
        map.addLayer({
          id: POINT_LAYER_ID,
          type: "circle",
          source: SOURCE_ID,
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": colors.point,
            "circle-emissive-strength": 1,
            "circle-radius": 10,
            "circle-stroke-color": colors.pointStroke,
            "circle-stroke-width": 2.5,
          },
        });

        map.on("click", CLUSTER_LAYER_ID, handleClusterClick);
        map.on("click", POINT_LAYER_ID, handlePointClick);
        map.on("mouseenter", CLUSTER_LAYER_ID, showPointer);
        map.on("mouseleave", CLUSTER_LAYER_ID, hidePointer);
        map.on("mouseenter", POINT_LAYER_ID, showPointer);
        map.on("mouseleave", POINT_LAYER_ID, hidePointer);
        setLoaded(true);
      };

      map.on("load", handleLoad);
      map.on("moveend", handleMoveEnd);

      const resizeObserver = new ResizeObserver(() => {
        map.resize();
        syncNavigationControl();
      });
      resizeObserver.observe(container);

      cleanupMap = () => {
        resizeObserver.disconnect();
        map.off("load", handleLoad);
        map.off("moveend", handleMoveEnd);
        map.remove();
        mapRef.current = null;
      };
    };

    if (appStore.persist.hasHydrated()) {
      initializeMap();
    } else {
      removeHydrationListener = appStore.persist.onFinishHydration(initializeMap);
    }

    return () => {
      disposed = true;
      removeHydrationListener?.();
      cleanupMap();
    };
  }, [appStore, onMapUnavailable, onSelectPoint, organizationId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    map.setConfigProperty("basemap", "lightPreset", theme === "dark" ? "night" : "day");
    applyLayerTheme(map, theme);
  }, [loaded, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    const source = map.getSource(SOURCE_ID) as GeoJSONSource;
    const heatSource = map.getSource(HEAT_SOURCE_ID) as GeoJSONSource;
    source.setData(toFeatureCollection(points));
    heatSource.setData(toFeatureCollection(points));

    if (points.length === 0) return;
    if (initialDataApplied.current) return;
    initialDataApplied.current = true;
    if (restoredViewport.current) return;

    const bounds = new mapboxgl.LngLatBounds();
    points.forEach((point) => bounds.extend([point.longitude, point.latitude]));
    map.fitBounds(bounds, {
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500,
      maxZoom: 15,
      padding: { bottom: 180, left: 48, right: 48, top: 96 },
    });
  }, [loaded, points]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;
    const pointsVisible = visualization === "points" ? "visible" : "none";
    map.setLayoutProperty(CLUSTER_LAYER_ID, "visibility", pointsVisible);
    map.setLayoutProperty(CLUSTER_COUNT_LAYER_ID, "visibility", pointsVisible);
    map.setLayoutProperty(POINT_LAYER_ID, "visibility", pointsVisible);
    map.setLayoutProperty(HEAT_LAYER_ID, "visibility", visualization === "heat" ? "visible" : "none");

    if (visualization === "heat") onSelectPoint(null);
  }, [loaded, onSelectPoint, visualization]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded || !selectedPoint || visualization !== "points") {
      setPopupContainer(null);
      return;
    }

    const container = document.createElement("div");
    const popup = new mapboxgl.Popup({
      className: "capture-map-popup",
      closeButton: true,
      closeOnClick: false,
      focusAfterOpen: true,
      maxWidth: "none",
      offset: 14,
    })
      .setLngLat([selectedPoint.longitude, selectedPoint.latitude])
      .setDOMContent(container)
      .addTo(map);
    const handleClose = () => onSelectPoint(null);
    popup.on("close", handleClose);
    setPopupContainer(container);
    map.easeTo({
      center: [selectedPoint.longitude, selectedPoint.latitude],
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300,
      offset: [0, -70],
      zoom: Math.max(map.getZoom(), 13),
    });

    return () => {
      popup.off("close", handleClose);
      popup.remove();
    };
  }, [loaded, onSelectPoint, selectedPoint, visualization]);

  return (
    <>
      <div
        ref={mapContainerRef}
        className="capture-map absolute inset-0"
        style={{ position: "absolute", inset: 0 }}
        role="region"
        aria-label={t("map")}
      />
      {popupContainer && selectedPoint
        ? createPortal(
            <MapLocationPopup key={selectedPoint.publicId} point={selectedPoint} onOpenDetail={onOpenDetail} />,
            popupContainer,
          )
        : null}
    </>
  );
};

export { CaptureMap };
