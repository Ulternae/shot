"use client";

import { CoreArrowsRotate, CoreCheck, CoreClock, CoreTrash } from "@zcorvus/core-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CaptureQueueRecord, CaptureQueueStatus } from "../../types/capture-queue.types";
import { CaptureQueueThumbnail } from "./capture-queue-thumbnail";

const statusClassNames: Record<CaptureQueueStatus, string> = {
  draft: "border-transparent bg-muted text-muted-foreground",
  failed: "border-transparent bg-destructive/10 text-destructive",
  pending_upload: "border-transparent bg-warning/10 text-warning",
  synced: "border-transparent bg-success/10 text-success",
  uploaded: "border-transparent bg-primary/10 text-primary",
  uploading: "border-transparent bg-primary/10 text-primary",
};

const formatDate = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

interface CaptureQueueItemProps {
  record: CaptureQueueRecord;
  removeCapture: (localCaptureId: string) => Promise<void>;
  retryCapture: (localCaptureId: string) => Promise<void>;
}

const CaptureQueueItem = ({ record, removeCapture, retryCapture }: CaptureQueueItemProps) => {
  const locale = useLocale();
  const t = useTranslations("capture.queue");

  return (
    <article className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-2.5 transition-colors hover:bg-muted/20">
      <CaptureQueueThumbnail blob={record.originalBlob} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-foreground">{record.description || t("untitled")}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.625rem] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CoreClock className="size-3" aria-hidden="true" />
            {formatDate(record.capturedAt, locale)}
          </span>
          <Badge variant="secondary" className="h-4 px-1.5 font-normal text-muted-foreground">
            {t("events_count", { count: record.events.length })}
          </Badge>
          <Badge variant="secondary" className="h-4 px-1.5 font-normal text-muted-foreground">
            {t("participants_count", {
              count: record.participantUserIds.length,
            })}
          </Badge>
        </div>
        {record.lastError ? <p className="mt-1 truncate text-[0.625rem] text-destructive">{record.lastError}</p> : null}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Badge variant="outline" className={statusClassNames[record.status]}>
          {record.status === "synced" ? <CoreCheck aria-hidden="true" /> : null}
          {t(`status.${record.status}`)}
        </Badge>
        {record.status === "failed" ? (
          <Button
            type="button"
            variant="ghost"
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
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-destructive"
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
