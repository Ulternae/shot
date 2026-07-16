"use client";

import { CoreCloudArrowUp, CoreWifi, CoreWifiSlash } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface CaptureQueueHeaderProps {
  isOnline: boolean;
}

const CaptureQueueHeader = ({ isOnline }: CaptureQueueHeaderProps) => {
  const t = useTranslations("capture.queue");

  return (
    <header className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center gap-2">
          <CoreCloudArrowUp className="size-3.5 text-primary" aria-hidden="true" />
          <h2 className="border-l border-border pl-2 text-xs font-semibold">{t("title")}</h2>
        </div>
        <p className="max-w-2xl text-xs/relaxed text-muted-foreground">{t("description")}</p>
      </div>
      <Badge variant="outline" className={cn(isOnline ? "text-success" : "text-warning")}>
        {isOnline ? <CoreWifi aria-hidden="true" /> : <CoreWifiSlash aria-hidden="true" />}
        {isOnline ? t("online") : t("offline")}
      </Badge>
    </header>
  );
};

export { CaptureQueueHeader };
export type { CaptureQueueHeaderProps };
