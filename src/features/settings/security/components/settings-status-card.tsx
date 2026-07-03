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

const SettingsStatusCard = ({ icon, title, description, status, action, tone = "default" }: SettingsStatusCardProps) => {

  return (
    <Card className="relative min-h-32 w-full gap-0 sm:max-w-[22rem]" size="sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          <span className={cn("absolute top-4 right-4 text-muted-foreground [&_svg]:size-3", tone === "success" && "text-success", tone === "warning" && "text-warning")}>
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
