"use client";

import { Fragment } from "react";
import { useTranslations } from "next-intl";
import { AppUserMenu } from "@/components/layout/app-user-menu";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Link, usePathname } from "@/i18n/navigation";

const formatSegmentLabel = (segment: string) => {
  return segment
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

const AppHeader = () => {
  const pathname = usePathname();
  const tRoutes = useTranslations("common.routes");
  const segments = pathname.split("/").filter(Boolean);
  const items = [
    {
      href: "/",
      label: tRoutes.has("dashboard") ? tRoutes("dashboard") : "Dashboard",
    },
    ...segments.map((segment, index) => {
      const labelKey = segment.replace(/-/g, "_");

      return {
        href: `/${segments.slice(0, index + 1).join("/")}`,
        label: tRoutes.has(labelKey)
          ? tRoutes(labelKey)
          : formatSegmentLabel(segment),
      };
    }),
  ];

  return (
    <header className="sticky top-3 z-50 m-3 flex h-16 items-center gap-3 border-none bg-transparent px-4 before:absolute before:top-[-0.9375rem] before:left-[-0.9375rem] before:z-[-1] before:h-16 before:w-[calc(100%_+_1.6875rem)] before:bg-[color-mix(in_srgb,var(--background)_95%,transparent)] before:backdrop-blur-2xl before:content-[''] after:absolute after:inset-0 after:z-0 after:rounded-xl after:border after:border-border after:bg-background after:shadow-xs after:content-[''] md:ml-4 [&>*]:relative [&>*]:z-[1]">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-5" />
        <Breadcrumb className="min-w-0 overflow-hidden">
          <BreadcrumbList>
            {items.map((item, index) => {
              const isLast = index === items.length - 1;

              return (
                <Fragment key={item.href}>
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage className="truncate max-w-[100px]">
                        {item.label}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link
                          className="truncate max-w-[100px]"
                          href={item.href}
                        >
                          {item.label}
                        </Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!isLast && <BreadcrumbSeparator />}
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <AppUserMenu />
      </div>
    </header>
  );
};

export { AppHeader };
