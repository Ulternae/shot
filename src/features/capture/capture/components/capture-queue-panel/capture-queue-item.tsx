"use client";

import { CoreArrowsRotate, CoreCheck, CoreCloudArrowUp, CoreTrash } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CaptureQueueRecord, CaptureQueueStatus } from "../../types/capture-queue.types";

const statusClassNames: Record<CaptureQueueStatus, string> = {
  draft: "text-muted-foreground",
  failed: "text-destructive",
  pending_upload: "text-warning",
  synced: "text-success",
  uploaded: "text-primary",
  uploading: "text-primary",
};

interface CaptureQueueItemProps {
  record: CaptureQueueRecord;
  removeCapture: (localCaptureId: string) => Promise<void>;
  retryCapture: (localCaptureId: string) => Promise<void>;
}

const CaptureQueueItem = ({ record, removeCapture, retryCapture }: CaptureQueueItemProps) => {
  const t = useTranslations("capture.queue");

  return (
    <article className="grid gap-3 rounded-md border border-border bg-background px-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <CoreCloudArrowUp
            className={cn("size-3.5 shrink-0", statusClassNames[record.status])}
            aria-hidden="true"
          />
          <p className="truncate text-xs font-semibold">{record.description || t("untitled")}</p>
        </div>
        <p className="mt-0.5 truncate text-[0.625rem] text-muted-foreground">{record.localCaptureId}</p>
        {record.lastError ? (
          <p className="mt-1 truncate text-[0.625rem] text-destructive">{record.lastError}</p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="outline" className={statusClassNames[record.status]}>
            {record.status === "synced" ? <CoreCheck aria-hidden="true" /> : null}
            {t(`status.${record.status}`)}
          </Badge>
          <Badge variant="outline">{t("events_count", { count: record.events.length })}</Badge>
          <Badge variant="outline">
            {t("size_value", {
              value: Math.round(record.size / 1024),
            })}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:justify-end">
        {record.status === "failed" ? (
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => {
              void retryCapture(record.localCaptureId);
            }}
          >
            <CoreArrowsRotate aria-hidden="true" />
            <span className="sr-only">{t("retry")}</span>
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={() => {
            void removeCapture(record.localCaptureId);
          }}
        >
          <CoreTrash aria-hidden="true" />
          <span className="sr-only">{t("remove")}</span>
        </Button>
      </div>
    </article>
  );
};

export { CaptureQueueItem };
export type { CaptureQueueItemProps };
