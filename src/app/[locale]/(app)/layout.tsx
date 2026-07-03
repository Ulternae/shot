import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AppStoreProvider } from "@/store/app/app.provider";

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout = async ({ children }: AppLayoutProps) => {

  return (
    <AppStoreProvider initialState={{}}>
      <AppShell>{children}</AppShell>
    </AppStoreProvider>
  )
};

export default AppLayout;
