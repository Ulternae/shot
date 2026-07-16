import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { AppShell } from "@/components/layout/app-shell";
import { getActiveOrganization } from "@/features/organizations/organizations/queries/get-active-organization";
import { AppStoreProvider } from "@/store/app/app.provider";
import { SIDEBAR_COOKIE_NAME, SIDEBAR_DEFAULT_OPEN } from "@/store/app/sidebar/sidebar.constants";

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout = async ({ children }: AppLayoutProps) => {
  const [activeOrganization, cookieStore] = await Promise.all([getActiveOrganization(), cookies()]);
  const sidebarCookie = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value;
  const sidebarOpen = sidebarCookie === "true" ? true : sidebarCookie === "false" ? false : SIDEBAR_DEFAULT_OPEN;

  return (
    <AppStoreProvider initialState={{ activeOrganization, sidebarOpen }}>
      <AppShell>{children}</AppShell>
    </AppStoreProvider>
  );
};

export default AppLayout;
