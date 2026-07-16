import { createDefaultMapFilters } from "./map.initial";
import type { MapActions, MapSliceStore } from "./map.types";

const mapActions = (
  set: Parameters<MapSliceStore>[0],
): MapActions => ({
  resetMapFilters: ({ organizationId }) =>
    set(
      (state) => {
        state.mapFiltersByOrganization[organizationId] =
          createDefaultMapFilters();
      },
      false,
      "map/resetMapFilters",
    ),

  setMapFilters: ({ filters, organizationId }) =>
    set(
      (state) => {
        const current =
          state.mapFiltersByOrganization[organizationId] ??
          createDefaultMapFilters();

        state.mapFiltersByOrganization[organizationId] = {
          ...current,
          ...filters,
          userIds: filters.userIds
            ? [...filters.userIds]
            : current.userIds,
        };
      },
      false,
      "map/setMapFilters",
    ),

  setMapViewport: ({ organizationId, viewport }) =>
    set(
      (state) => {
        state.mapViewportByOrganization[organizationId] = viewport;
      },
      false,
      "map/setMapViewport",
    ),
});

export { mapActions };
