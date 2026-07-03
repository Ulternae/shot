"use client";

import { Slot } from "@radix-ui/react-slot";
import { CoreBook } from "@zcorvus/core-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";

const MOBILE_QUERY = "(max-width: 47.98rem)";

const sidebarPanelClassName =
  "flex h-full min-h-0 flex-col bg-[var(--sidebar)] text-[var(--sidebar-foreground)]";

interface SidebarContextValue {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

interface SidebarProviderProps extends ComponentProps<"div"> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function SidebarProvider({
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  className,
  children,
  ...props
}: SidebarProviderProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [openMobile, setOpenMobile] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const open = controlledOpen ?? internalOpen;

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [controlledOpen, onOpenChange],
  );

  const toggleSidebar = useCallback(() => {
    const mobile = window.matchMedia(MOBILE_QUERY).matches;

    if (mobile) {
      setOpenMobile((currentOpen) => !currentOpen);
      return;
    }

    setOpen(!open);
  }, [open, setOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const syncMobileState = () => setIsMobile(mediaQuery.matches);

    syncMobileState();
    mediaQuery.addEventListener("change", syncMobileState);

    return () => mediaQuery.removeEventListener("change", syncMobileState);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "b" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  const value = useMemo<SidebarContextValue>(
    () => ({
      state: open ? "expanded" : "collapsed",
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
    }),
    [isMobile, open, openMobile, setOpen, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-provider"
        className={cn(
          "relative flex w-full min-h-screen [min-height:100dvh] bg-[var(--background)] [--sidebar-width:17rem] [--sidebar-width-icon:4.5rem]",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

function useSidebar() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }

  return context;
}

interface SidebarProps extends ComponentProps<"aside"> {
  mobileTitle?: string;
  mobileDescription?: string;
}

function Sidebar({
  className,
  children,
  mobileTitle = "Navigation",
  mobileDescription = "Application navigation",
  ...props
}: SidebarProps) {
  const { state, isMobile, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[min(24rem,90vw)] max-w-none gap-0 overflow-hidden p-0"
        >
          <SheetTitle className="sr-only">{mobileTitle}</SheetTitle>
          <SheetDescription className="sr-only">
            {mobileDescription}
          </SheetDescription>

          <aside
            data-slot="sidebar"
            data-mobile="true"
            className={cn(sidebarPanelClassName, "w-full", className)}
            {...props}
          >
            {children}
          </aside>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      data-slot="sidebar"
      data-state={state}
      className={cn(
        "group/sidebar sticky top-0 z-40 hidden h-screen [height:100dvh] w-[var(--sidebar-width)] shrink-0 grow-0 basis-[var(--sidebar-width)] py-3 pl-3 transition-[width,flex-basis] duration-300 ease-in-out md:block data-[state=collapsed]:w-[var(--sidebar-width-icon)] data-[state=collapsed]:basis-[var(--sidebar-width-icon)] motion-reduce:duration-[1ms]",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          sidebarPanelClassName,
          "relative rounded-[var(--radius-xl)] border border-[var(--sidebar-border)] shadow-[var(--shadow-xs)]",
        )}
      >
        {children}
      </div>
    </aside>
  );
}

function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex-none border-b border-transparent px-3 py-4 group-data-[state=collapsed]/sidebar:px-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-1 overflow-x-hidden overflow-y-auto",
        className,
      )}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(
        "mt-auto flex-none border-t border-[var(--sidebar-border)] px-3 py-4 group-data-[state=collapsed]/sidebar:px-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      className={cn(
        "flex flex-col gap-1 px-3 py-2 group-data-[state=collapsed]/sidebar:px-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroupLabel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn(
        "h-7 overflow-hidden whitespace-nowrap px-2 py-2 text-xs leading-none text-[var(--muted-foreground)] transition-[height,padding,opacity] duration-300 ease-in-out group-data-[state=collapsed]/sidebar:h-0 group-data-[state=collapsed]/sidebar:p-0 group-data-[state=collapsed]/sidebar:opacity-0 motion-reduce:duration-[1ms]",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroupContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      className={cn("min-w-0", className)}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      {...props}
    />
  );
}

function SidebarMenuItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      className={cn("relative min-w-0", className)}
      {...props}
    />
  );
}

interface SidebarMenuButtonProps extends ComponentProps<"button"> {
  asChild?: boolean;
  isActive?: boolean;
  tooltip?: ReactNode;
}

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  tooltip,
  className,
  ...props
}: SidebarMenuButtonProps) {
  const { state, isMobile } = useSidebar();
  const Component = asChild ? Slot : "button";

  const button = (
    <Component
      data-slot="sidebar-menu-button"
      data-active={isActive}
      className={cn(
        "flex h-10 w-full min-w-0 cursor-pointer items-center gap-3 overflow-hidden whitespace-nowrap rounded-[var(--radius-md)] bg-transparent px-3 text-left text-sm text-[var(--sidebar-foreground)] transition-colors duration-150 ease-in-out hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)] data-[active=true]:bg-[var(--sidebar-accent)] data-[active=true]:font-semibold data-[active=true]:text-[var(--sidebar-accent-foreground)] aria-disabled:cursor-not-allowed aria-disabled:text-[color-mix(in_srgb,var(--sidebar-foreground)_45%,transparent)] aria-disabled:hover:bg-transparent aria-disabled:hover:text-[color-mix(in_srgb,var(--sidebar-foreground)_45%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 [&>span:not([data-slot=sidebar-menu-badge])]:truncate [&>svg]:pointer-events-none [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem] [&>svg]:shrink-0 group-data-[state=collapsed]/sidebar:gap-0 group-data-[state=collapsed]/sidebar:px-3 group-data-[state=collapsed]/sidebar:[&>span]:w-0 group-data-[state=collapsed]/sidebar:[&>span]:opacity-0",
        className,
      )}
      {...props}
    />
  );

  if (!tooltip || state !== "collapsed" || isMobile) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{tooltip}</TooltipContent>
    </Tooltip>
  );
}

function SidebarMenuBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="sidebar-menu-badge"
      className={cn(
        "ml-auto inline-flex h-[1.375rem] min-w-[1.375rem] items-center justify-center rounded-full bg-[var(--secondary)] px-1.5 text-[0.6875rem] font-semibold text-[var(--sidebar-foreground)] group-data-[state=collapsed]/sidebar:hidden",
        className,
      )}
      {...props}
    />
  );
}

function SidebarInset({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "w-full min-w-0 flex-1 bg-[var(--background)]",
        className,
      )}
      {...props}
    />
  );
}

interface SidebarTriggerProps extends ComponentProps<typeof Button> {
  label?: string;
}

function SidebarTrigger({
  className,
  label = "Toggle sidebar",
  onClick,
  ...props
}: SidebarTriggerProps) {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      className={cn("text-[var(--foreground)]", className)}
      aria-label={label}
      title={label}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <CoreBook aria-hidden="true" />
    </Button>
  );
}

interface SidebarRailProps extends ComponentProps<"button"> {
  label?: string;
}

function SidebarRail({
  className,
  label = "Toggle sidebar",
  onClick,
  ...props
}: SidebarRailProps) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      data-slot="sidebar-rail"
      className={cn(
        "absolute inset-y-0 -right-2 z-[1] hidden w-4 cursor-ew-resize bg-transparent md:block after:absolute after:top-[20%] after:bottom-[20%] after:left-1/2 after:w-0.5 after:rounded-full after:bg-transparent after:content-[''] after:transition-colors after:duration-150 hover:after:bg-[var(--sidebar-border)] motion-reduce:after:duration-[1ms]",
        className,
      )}
      aria-label={label}
      title={label}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    />
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
};