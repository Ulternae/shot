import type { ReactNode } from "react";

interface SettingsLayoutProps {
  children: ReactNode;
}

const SettingsLayout = async ({ children }: SettingsLayoutProps) => {
  return (
    <div className="mx-auto my-auto flex h-full w-full max-w-5xl items-center justify-center py-4">
      {children}
    </div>
  );
};

export default SettingsLayout;
