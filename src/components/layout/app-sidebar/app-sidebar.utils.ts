import type { NavigationItem } from "./app-sidebar.types";

interface IsRouteActiveProps {
  pathname: string;
  href: string;
}

interface IsItemDisabledProps {
  item: NavigationItem;
  isAuthenticated: boolean;
}

const isRouteActive = ({ pathname, href }: IsRouteActiveProps) => {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
};

const isItemDisabled = ({ item, isAuthenticated}: IsItemDisabledProps) => {
  if (item.requiresAuth && !isAuthenticated) {
    return true;
  }


  return false;
};

export { isItemDisabled, isRouteActive };
