"use client";

import { useCallback, type ReactNode } from "react";
import { AppPreferences } from "@/components/common/app-preferences";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useAppStore } from "@/store/app/app.provider";

interface AppShellProps {
  children: ReactNode;
}

function AppShell({ children }: AppShellProps) {
  const sidebarOpen = useAppStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);
  const handleSidebarOpenChange = useCallback(
    (open: boolean) => setSidebarOpen({ open }),
    [setSidebarOpen],
  );

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={handleSidebarOpenChange}
    >
      <AppSidebar />
      <SidebarInset className="relative">
        <AppHeader />
        <div className="grid min-h-[calc(100dvh-6.5rem)] place-items-center px-3 pb-3 md:pl-4">
          {children}
        </div>
        <AppPreferences className="absolute right-3 bottom-3 z-50 rounded-tl-lg rounded-br-lg bg-[color-mix(in_srgb,var(--background)_80%,transparent)] p-2 backdrop-blur-2xl" />
      </SidebarInset>
    </SidebarProvider>
  );
}

export { AppShell };
