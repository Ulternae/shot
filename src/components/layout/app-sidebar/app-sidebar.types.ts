import type { CoreHouseProps } from "@zcorvus/core-react";
import type { ComponentType } from "react";

type NavigationIcon = ComponentType<CoreHouseProps>;

interface NavigationItem {
  label: string;
  href: string;
  icon: NavigationIcon;
  badge?: string;
  exact?: boolean;
  requiresAuth?: boolean;
  children?: NavigationItem[];
}

interface NavigationGroup {
  label?: string;
  items: NavigationItem[];
}

export type { NavigationGroup, NavigationIcon, NavigationItem };
