import type { Store } from "@/store/types";
import type { AppStoreState } from "../app.store";

type MapPeriod = "today" | "7d" | "30d" | "custom";
type MapVisualization = "points" | "heat";

type MapDateRange = {
  from: string;
  to: null | string;
};

type MapFilters = {
  dateRange: null | MapDateRange;
  period: MapPeriod;
  userIds: string[];
  visualization: MapVisualization;
};

type MapViewport = {
  latitude: number;
  longitude: number;
  zoom: number;
};

type MapFiltersByOrganization = Record<string, MapFilters>;
type MapViewportByOrganization = Record<string, MapViewport>;

type SetMapFilters = {
  filters: Partial<MapFilters>;
  organizationId: string;
};

type ResetMapFilters = {
  organizationId: string;
};

type SetMapViewport = {
  organizationId: string;
  viewport: MapViewport;
};

export type MapState = {
  mapFiltersByOrganization: MapFiltersByOrganization;
  mapViewportByOrganization: MapViewportByOrganization;
};

export type MapActions = {
  resetMapFilters: (payload: ResetMapFilters) => void;
  setMapFilters: (payload: SetMapFilters) => void;
  setMapViewport: (payload: SetMapViewport) => void;
};

export type MapSlice = MapActions & MapState;
export type MapSliceStore = Store<AppStoreState, MapSlice>;
export type {
  MapDateRange,
  MapFilters,
  MapFiltersByOrganization,
  MapPeriod,
  MapViewport,
  MapViewportByOrganization,
  MapVisualization,
  ResetMapFilters,
  SetMapFilters,
  SetMapViewport,
};
