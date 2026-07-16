import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  action?: ReactNode;
  className?: string;
  description: string;
  icon: ReactNode;
  title: string;
}

const PageHeader = ({ action, className, description, icon, title }: PageHeaderProps) => (
  <header className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
    <div className="flex max-w-3xl flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="text-primary [&_svg]:size-3.5">{icon}</span>
        <h1 className="border-l border-border pl-2 text-xs font-semibold">
          {title}
        </h1>
      </div>

      <p className="max-w-3xl text-xs/relaxed text-muted-foreground">{description}</p>
    </div>

    {action}
  </header>
);

export { PageHeader };
export type { PageHeaderProps };
