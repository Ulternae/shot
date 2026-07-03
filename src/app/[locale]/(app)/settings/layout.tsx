import type { ReactNode } from "react";

interface SettingsLayoutProps {
  children: ReactNode;
}

const SettingsLayout = async ({ children }: SettingsLayoutProps) => {

  return (
    <div className="max-w-5xl mx-auto py-4 my-auto h-full flex items-center">
      {children}
    </div>
  );
};

export default SettingsLayout;
