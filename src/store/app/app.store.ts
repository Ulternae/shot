import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { devtools, persist, subscribeWithSelector } from "zustand/middleware";

import type { MapSlice } from "./map/map.types";
import { createMapSlice } from "./map/map.slice";
import type { OrganizationSlice } from "./organization/organization.types";
import { createOrganizationSlice } from "./organization/organization.slice";

export type AppStoreState = MapSlice & OrganizationSlice;

export const appStore = (initialState: Partial<AppStoreState> = {}) => {
  return create<AppStoreState>()(
    subscribeWithSelector(
      persist(
        devtools(
          immer((set, get, store) => ({
            ...createMapSlice(set, get, store),
            ...createOrganizationSlice(set, get, store),
            ...initialState,
          })),
        ),
        {
          name: "shot",
          partialize: (state) => ({
            activeOrganization: state.activeOrganization,
            mapViewportByProject: state.mapViewportByProject,
            incidentLocationDraftByProject: state.incidentLocationDraftByProject,
          }),
        },
      ),
    ),
  );
};

export type AppStore = ReturnType<typeof appStore>;
