import type { Store } from "@/store/types";
import type { AppStoreState } from "../app.store";

type SetSidebarOpen = {
  open: boolean;
};

export type SidebarState = {
  sidebarOpen: boolean;
};

export type SidebarActions = {
  setSidebarOpen: (params: SetSidebarOpen) => void;
};

export type SidebarSlice = SidebarState & SidebarActions;
export type SidebarSliceStore = Store<AppStoreState, SidebarSlice>;
export type { SetSidebarOpen };
