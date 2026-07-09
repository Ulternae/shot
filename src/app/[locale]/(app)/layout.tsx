import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getActiveOrganization } from "@/features/organizations/organizations/queries/get-active-organization";
import { AppStoreProvider } from "@/store/app/app.provider";

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout = async ({ children }: AppLayoutProps) => {
  const activeOrganization = await getActiveOrganization();

  return (
    <AppStoreProvider initialState={{ activeOrganization }}>
      <AppShell activeOrganization={activeOrganization}>{children}</AppShell>
    </AppStoreProvider>
  );
};

export default AppLayout;
