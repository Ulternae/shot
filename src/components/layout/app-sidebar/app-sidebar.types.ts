import type { CoreHouseProps } from "@zcorvus/core-react";

type NavigationIcon = React.ComponentType<CoreHouseProps>;

interface NavigationItem {
  label: string;
  href: string;
  icon: NavigationIcon;
  badge?: string;
  requiresAuth?: boolean;
}

interface NavigationGroup {
  label?: string;
  items: NavigationItem[];
}

export type { NavigationGroup, NavigationIcon, NavigationItem };
