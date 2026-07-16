import type { SidebarState } from "./sidebar.types";
import { SIDEBAR_DEFAULT_OPEN } from "./sidebar.constants";

const initialSidebarState: SidebarState = {
  sidebarOpen: SIDEBAR_DEFAULT_OPEN,
};

export { initialSidebarState };
