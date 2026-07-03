"use client";

import {
  CoreBuilding,
  CoreClipboard,
  CoreFolder,
  CoreGear,
  CoreHouse,
  CoreMap,
} from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import type { NavigationGroup, NavigationItem } from "./app-sidebar.types";
import { SidebarNavigationItem } from "./sidebar-navigation-item";
import { Logo } from "@/components/common/logo";

const AppSidebar = () => {
  const pathname = usePathname();

  const tRoutes = useTranslations("common.routes");

  const { setOpenMobile } = useSidebar();

  const isAuthenticated = true

  const closeMobileSidebar = () => {
    setOpenMobile(false);
  };

  const navigationGroups: NavigationGroup[] = [
    {
      items: [
        {
          label: tRoutes("dashboard"),
          href: "/",
          icon: CoreHouse,
        },
      ],
    },
    {
      label: tRoutes("general"),
      items: [
        {
          label: tRoutes("projects"),
          href: "/projects",
          icon: CoreFolder,
          requiresAuth: true
        },
        {
          label: tRoutes("incidents"),
          href: "/incidents",
          icon: CoreClipboard,
          requiresAuth: true
        },
        {
          label: tRoutes("map"),
          href: "/map",
          icon: CoreMap,
          requiresAuth: true
        },
        {
          label: tRoutes("organizations"),
          href: "/organizations",
          icon: CoreBuilding,
          requiresAuth: true,
        },
      ],
    },
  ];

  const footerItem: NavigationItem = {
    label: tRoutes("settings"),
    href: "/settings",
    icon: CoreGear,
    requiresAuth: true,
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href="/"
          className="flex h-11 min-w-0 items-center gap-3 overflow-hidden rounded-md outline-none transition-[gap] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [[data-state=collapsed]_&]:gap-0"
          onClick={closeMobileSidebar}
        >
          <span className="inline-flex h-10 w-[42px] flex-none items-center justify-center rounded-lg border border-[color-mix(in_srgb,var(--sidebar-primary)_40%,transparent)] bg-sidebar-primary">
            <Logo className="fill-sidebar-primary-foreground" />
          </span>
          <div className="w-full overflow-hidden text-ellipsis whitespace-nowrap opacity-100 transition-[width,opacity] duration-300 [[data-state=collapsed]_&]:w-0 [[data-state=collapsed]_&]:opacity-0">
            <span className="text-lg font-bold">Brand</span>
            <p className="text-sm text-muted-foreground">Active Organization</p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {navigationGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label ?? groupIndex}>
            {group.label && (
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            )}

            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarNavigationItem
                    key={item.href}
                    item={item}
                    pathname={pathname}
                    isAuthenticated={isAuthenticated}
                    onNavigate={closeMobileSidebar}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarNavigationItem
            item={footerItem}
            pathname={pathname}
            isAuthenticated={isAuthenticated}
            onNavigate={closeMobileSidebar}
          />
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>

  );
}

export { AppSidebar };
