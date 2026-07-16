import type { SidebarActions, SidebarSliceStore } from "./sidebar.types";
import {
  SIDEBAR_COOKIE_MAX_AGE,
  SIDEBAR_COOKIE_NAME,
} from "./sidebar.constants";

const persistSidebarOpen = (open: boolean) => {
  if (typeof document === "undefined") return;

  const secureAttribute =
    window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${SIDEBAR_COOKIE_NAME}=${String(open)}; Path=/; Max-Age=${SIDEBAR_COOKIE_MAX_AGE}; SameSite=Lax${secureAttribute}`;
};

const sidebarActions = (
  set: Parameters<SidebarSliceStore>[0],
): SidebarActions => ({
  setSidebarOpen: ({ open }) => {
    set(
      (state) => {
        state.sidebarOpen = open;
      },
      false,
      "sidebar/setSidebarOpen",
    );

    persistSidebarOpen(open);
  },
});

export { sidebarActions };
