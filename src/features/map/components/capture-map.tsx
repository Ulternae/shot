"use client";

import mapboxgl, { type GeoJSONSource, type Map as MapboxMap, type MapMouseEvent } from "mapbox-gl";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { clientEnv } from "@/config/env.client";
import type { MapPoint } from "@/features/map/types/map.types";
import { MapLocationPopup } from "./map-location-popup";
import { useAppStore } from "@/store/app/app.provider";
import type { MapVisualization } from "@/store/app/map/map.types";
import { useTheme } from "@/store/theme/theme.provider";

const SOURCE_ID = "capture-locations";
const CLUSTER_LAYER_ID = "capture-clusters";
const CLUSTER_COUNT_LAYER_ID = "capture-cluster-count";
const POINT_LAYER_ID = "capture-points";
const HEAT_LAYER_ID = "capture-heat";
const DEFAULT_VIEWPORT = { latitude: 4.711, longitude: -74.0721, zoom: 10 };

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
  const initialViewport = useRef(
    useAppStore((state) => state.mapViewportByOrganization[organizationId] ?? DEFAULT_VIEWPORT),
  );
  const setMapViewport = useAppStore((state) => state.setMapViewport);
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
    const navigationMedia = window.matchMedia("(min-width: 640px)");
    let navigationControlAdded = false;
    const syncNavigationControl = () => {
      if (navigationMedia.matches && !navigationControlAdded) {
        map.addControl(navigationControl, "bottom-right");
        navigationControlAdded = true;
      } else if (!navigationMedia.matches && navigationControlAdded) {
        map.removeControl(navigationControl);
        navigationControlAdded = false;
      }
    };
    syncNavigationControl();
    navigationMedia.addEventListener("change", syncNavigationControl);

    const handleMoveEnd = () => {
      const center = map.getCenter();
      setMapViewport({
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
      const styles = getComputedStyle(document.documentElement);
      const primary = styles.getPropertyValue("--primary").trim() || "#6b26d9";
      const primaryForeground = styles.getPropertyValue("--primary-foreground").trim() || "#ffffff";

      map.addSource(SOURCE_ID, {
        type: "geojson",
        data: toFeatureCollection([]),
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 44,
      });
      map.addLayer({
        id: HEAT_LAYER_ID,
        type: "heatmap",
        source: SOURCE_ID,
        maxzoom: 17,
        layout: { visibility: "none" },
        paint: {
          "heatmap-color": [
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
          "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 0.8, 14, 2.5],
          "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 12, 0.9, 17, 0.25],
          "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 6, 14, 36],
          "heatmap-weight": 1,
        },
      });
      map.addLayer({
        id: CLUSTER_LAYER_ID,
        type: "circle",
        source: SOURCE_ID,
        filter: ["has", "point_count"],
        paint: {
          "circle-color": primary,
          "circle-opacity": 0.9,
          "circle-radius": ["step", ["get", "point_count"], 17, 10, 21, 100, 26, 1000, 31],
          "circle-stroke-color": "rgba(255,255,255,0.75)",
          "circle-stroke-width": 2,
        },
      });
      map.addLayer({
        id: CLUSTER_COUNT_LAYER_ID,
        type: "symbol",
        source: SOURCE_ID,
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
          "text-size": 12,
        },
        paint: { "text-color": primaryForeground },
      });
      map.addLayer({
        id: POINT_LAYER_ID,
        type: "circle",
        source: SOURCE_ID,
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": primary,
          "circle-radius": 7,
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 2,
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

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      navigationMedia.removeEventListener("change", syncNavigationControl);
      map.off("load", handleLoad);
      map.off("moveend", handleMoveEnd);
      map.remove();
      mapRef.current = null;
    };
  }, [onMapUnavailable, onSelectPoint, organizationId, setMapViewport]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    map.setConfigProperty("basemap", "lightPreset", theme === "dark" ? "night" : "day");
  }, [loaded, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    const source = map.getSource(SOURCE_ID) as GeoJSONSource;
    source.setData(toFeatureCollection(points));

    if (points.length === 0) return;
    const shouldFit = initialDataApplied.current || initialViewport.current === DEFAULT_VIEWPORT;
    initialDataApplied.current = true;
    if (!shouldFit) return;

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
