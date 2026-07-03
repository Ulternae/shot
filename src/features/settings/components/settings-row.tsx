import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SettingsRowProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}

const SettingsRow = ({
  icon,
  title,
  description,
  meta,
  action,
  className,
}: SettingsRowProps) => {
  return (
    <div className={cn("flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5">
          {icon}
          <h3 className="truncate text-xs/relaxed font-medium text-foreground">{title}</h3>
        </div>
        {description && (
          <p className="mt-1 max-w-xl text-xs/relaxed text-muted-foreground">{description}</p>
        )}
        {meta}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2 sm:justify-end">{action}</div>}
    </div>
  );
};

export { SettingsRow };
