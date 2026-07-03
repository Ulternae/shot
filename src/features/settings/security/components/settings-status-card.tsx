import type { ReactNode } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SettingsStatusCardProps {
  icon?: ReactNode;
  title: string;
  description: string;
  status: string;
  action?: ReactNode;
  tone?: "default" | "success" | "warning";
}

const SettingsStatusCard = ({
  icon,
  title,
  description,
  status,
  action,
  tone = "default",
}: SettingsStatusCardProps) => {
  return (
    <Card className="min-h-40 w-full sm:max-w-[22rem]" size="sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          <span
            className={cn(
              "text-muted-foreground [&_svg]:size-3.5",
              tone === "success" && "text-green-500",
              tone === "warning" && "text-yellow-500",
            )}
          >
            {icon}
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs/relaxed text-muted-foreground">{description}</p>
      </CardContent>
      <CardFooter className="mt-auto justify-between gap-3">
        <p className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">{status}</p>
        {action}
      </CardFooter>
    </Card>
  );
};

export { SettingsStatusCard };
