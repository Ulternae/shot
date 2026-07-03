import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SettingsSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

const SettingsSection = ({ title, children, className }: SettingsSectionProps) => {
  return (
    <section className={cn("flex flex-col gap-6", className)}>
      <h2 className="w-fit rounded-md bg-muted/50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
};

export { SettingsSection };
