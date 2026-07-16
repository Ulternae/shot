import type { MapFilters, MapState } from "./map.types";

const DEFAULT_MAP_FILTERS: MapFilters = {
  dateRange: null,
  period: "today",
  userIds: [],
  visualization: "points",
};

const initialMapState: MapState = {
  mapFiltersByOrganization: {},
  mapViewportByOrganization: {},
};

const createDefaultMapFilters = (): MapFilters => ({
  ...DEFAULT_MAP_FILTERS,
  userIds: [],
});

export { createDefaultMapFilters, DEFAULT_MAP_FILTERS, initialMapState };
