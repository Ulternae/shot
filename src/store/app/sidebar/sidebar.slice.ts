import { sidebarActions } from "./sidebar.actions";
import { initialSidebarState } from "./sidebar.initial";
import type { SidebarSliceStore } from "./sidebar.types";

const createSidebarSlice: SidebarSliceStore = (set) => ({
  ...initialSidebarState,
  ...sidebarActions(set),
});

export { createSidebarSlice };
