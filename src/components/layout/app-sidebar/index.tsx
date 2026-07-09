"use client";

import {
  CoreBuilding,
  CoreCamera,
  CoreClock,
  CoreGear,
  CoreHouse,
  CoreMap,
  CoreShieldCheck,
  CoreSignalFair,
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
import { useAppStore } from "@/store/app/app.provider";

const AppSidebar = () => {
  const pathname = usePathname();

  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("layout.sidebar");
  const tRoutes = useTranslations("common.routes");

  const activeOrganization = useAppStore((state) => state.activeOrganization);
  const { setOpenMobile } = useSidebar();

  const isAuthenticated = true;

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
      label: tSidebar("content"),
      items: [
        {
          label: tRoutes("map"),
          href: "/map",
          icon: CoreMap,
          requiresAuth: true,
        },
        {
          label: tRoutes("organizations"),
          href: "/organizations",
          icon: CoreBuilding,
          requiresAuth: true,
        },
        {
          label: tRoutes("photo"),
          href: "/capture",
          icon: CoreCamera,
          requiresAuth: true,
          children: [
            {
              label: tRoutes("capture"),
              href: "/capture",
              icon: CoreCamera,
              exact: true,
              requiresAuth: true,
            },
            {
              label: tRoutes("history"),
              href: "/capture/history",
              icon: CoreClock,
              requiresAuth: true,
            },
          ],
        },
        {
          label: tRoutes("settings"),
          href: "/settings",
          icon: CoreGear,
          requiresAuth: true,
          children: [
            {
              label: tRoutes("general"),
              href: "/settings/general",
              icon: CoreSignalFair,
              requiresAuth: true,
            },
            {
              label: tRoutes("security"),
              href: "/settings/security",
              icon: CoreShieldCheck,
              requiresAuth: true,
            },
          ],
        },
      ],
    },
  ];

  const footerItem: NavigationItem = {
    label: tRoutes("capture"),
    href: "/capture",
    icon: CoreCamera,
    requiresAuth: true,
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href="/"
          className="flex h-8 min-w-0 items-center gap-2 overflow-hidden rounded-md px-1 outline-none transition-[gap] focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-2 [[data-state=collapsed]_&]:justify-center [[data-state=collapsed]_&]:gap-0 [[data-state=collapsed]_&]:px-0"
          onClick={closeMobileSidebar}
        >
          <span className="inline-flex size-7 flex-none items-center justify-center rounded-md border border-[color-mix(in_srgb,var(--sidebar-primary)_35%,transparent)] bg-sidebar-primary">
            <Logo className="size-5 fill-sidebar-primary-foreground" />
          </span>
          <div className="w-full min-w-0 overflow-hidden whitespace-nowrap opacity-100 transition-[width,opacity] duration-300 [[data-state=collapsed]_&]:w-0 [[data-state=collapsed]_&]:opacity-0">
            <span className="block truncate text-xs/none font-semibold uppercase tracking-wide">
              {tCommon("brand")}
            </span>
            <p className="truncate text-xs/tight text-muted-foreground">
              {activeOrganization?.name ?? tSidebar("active_workspace")}
            </p>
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
};

export { AppSidebar };
