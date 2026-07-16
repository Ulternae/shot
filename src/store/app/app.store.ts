import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { devtools, persist, subscribeWithSelector } from "zustand/middleware";

import type { MapSlice } from "./map/map.types";
import { createMapSlice } from "./map/map.slice";
import type { OrganizationSlice } from "./organization/organization.types";
import { createOrganizationSlice } from "./organization/organization.slice";
import type { SidebarSlice } from "./sidebar/sidebar.types";
import { createSidebarSlice } from "./sidebar/sidebar.slice";

export type AppStoreState = MapSlice & OrganizationSlice & SidebarSlice;

export const appStore = (initialState: Partial<AppStoreState> = {}) => {
  return create<AppStoreState>()(
    subscribeWithSelector(
      persist(
        devtools(
          immer((set, get, store) => ({
            ...createMapSlice(set, get, store),
            ...createOrganizationSlice(set, get, store),
            ...createSidebarSlice(set, get, store),
            ...initialState,
          })),
        ),
        {
          name: "shot",
          partialize: (state) => ({
            mapViewportByProject: state.mapViewportByProject,
            incidentLocationDraftByProject: state.incidentLocationDraftByProject,
          }),
        },
      ),
    ),
  );
};

export type AppStore = ReturnType<typeof appStore>;
