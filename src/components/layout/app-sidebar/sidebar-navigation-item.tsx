import { useState } from "react";
import {
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { NavigationItem } from "./app-sidebar.types";
import { isItemDisabled, isRouteActive } from "./app-sidebar.utils";

interface SidebarNavigationItemProps {
  item: NavigationItem;
  pathname: string;
  isAuthenticated: boolean;
  onNavigate: () => void;
}

const SidebarNavigationItem = ({
  item,
  pathname,
  isAuthenticated,
  onNavigate,
}: SidebarNavigationItemProps) => {
  const { state } = useSidebar();
  const Icon = item.icon;

  const disabled = isItemDisabled({ item, isAuthenticated });
  const hasChildren = Boolean(item.children?.length);

  const childActive = item.children?.some((child) =>
    child.exact
      ? pathname === child.href
      : isRouteActive({ pathname, href: child.href }),
  );

  const active =
    !disabled &&
    (isRouteActive({ pathname, href: item.href }) || Boolean(childActive));

  const [open, setOpen] = useState(Boolean(childActive));

  const content = (
    <>
      <Icon aria-hidden="true" />
      <span>{item.label}</span>
      {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
    </>
  );

  if (disabled) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          disabled
          aria-disabled="true"
          isActive={false}
          tooltip={item.label}
        >
          {content}
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  if (hasChildren) {
    if (state === "collapsed") {
      return (
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                type="button"
                isActive={active}
                aria-label={item.label}
                aria-haspopup="menu"
              >
                {content}
              </SidebarMenuButton>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              side="right"
              align="start"
              sideOffset={8}
              className="w-44"
            >
              <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
              <DropdownMenuSeparator />

              {item.children?.map((child) => {
                const ChildIcon = child.icon;
                const childDisabled = isItemDisabled({
                  item: child,
                  isAuthenticated,
                });
                const childIsActive =
                  !childDisabled &&
                  (child.exact
                    ? pathname === child.href
                    : isRouteActive({ pathname, href: child.href }));

                if (childDisabled) {
                  return (
                    <DropdownMenuItem key={child.href} disabled>
                      <ChildIcon aria-hidden="true" />
                      <span>{child.label}</span>
                    </DropdownMenuItem>
                  );
                }

                return (
                  <DropdownMenuItem
                    key={child.href}
                    asChild
                    className={cn(
                      childIsActive &&
                        "bg-accent text-accent-foreground",
                    )}
                  >
                    <Link
                      href={child.href}
                      onClick={onNavigate}
                      aria-current={childIsActive ? "page" : undefined}
                    >
                      <ChildIcon aria-hidden="true" />
                      <span>{child.label}</span>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      );
    }

    return (
      <Collapsible open={open} onOpenChange={setOpen} asChild>
        <SidebarMenuItem className="space-y-0.5">
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              type="button"
              isActive={active}
              tooltip={item.label}
              className="group/collapsible"
            >
              {content}

              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="ml-auto size-3 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[state=collapsed]/sidebar:hidden"
              >
                <path
                  d="M7.5 5l5 5-5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </SidebarMenuButton>
          </CollapsibleTrigger>

          <CollapsibleContent asChild>
            <ul className="ml-5 flex min-w-0 flex-col gap-0.5 border-l border-[var(--sidebar-border)] pl-2 group-data-[state=collapsed]/sidebar:hidden">
              {item.children?.map((child) => {
                const ChildIcon = child.icon;
                const childDisabled = isItemDisabled({
                  item: child,
                  isAuthenticated,
                });

                const childIsActive =
                  !childDisabled &&
                  (child.exact
                    ? pathname === child.href
                    : isRouteActive({ pathname, href: child.href }));

                return (
                  <li className="min-w-0" key={child.href}>
                    {childDisabled ? (
                      <span className="flex h-6 min-w-0 cursor-not-allowed items-center gap-1.5 overflow-hidden rounded-md px-2 text-[0.6875rem]/relaxed font-medium text-muted-foreground opacity-50">
                        <ChildIcon
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{child.label}</span>
                      </span>
                    ) : (
                      <Link
                        href={child.href}
                        onClick={onNavigate}
                        className={cn(
                          "flex h-6 min-w-0 items-center gap-1.5 overflow-hidden rounded-md px-2 text-[0.6875rem]/relaxed font-medium text-[var(--sidebar-foreground)] transition-colors hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]",
                          childIsActive &&
                            "bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)]",
                        )}
                      >
                        <ChildIcon
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{child.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} tooltip={item.label}>
        <Link href={item.href} onClick={onNavigate}>
          {content}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
};

export { SidebarNavigationItem };
