"use client";

import {
  CoreArrowsRotate,
  CoreCheck,
  CoreCloudArrowUp,
  CoreDatabase,
  CoreTrash,
  CoreWifi,
  CoreWifiSlash,
} from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type {
  CaptureQueueRecord,
  CaptureQueueStatus,
} from "@/features/capture/capture/lib/capture-queue.types";

interface CaptureQueuePanelProps {
  error: null | string;
  isLoading: boolean;
  isOnline: boolean;
  onRemove: (localCaptureId: string) => Promise<void>;
  onRetry: (localCaptureId: string) => Promise<void>;
  records: CaptureQueueRecord[];
  summary: {
    failed: number;
    pending: number;
    uploaded: number;
    uploading: number;
    synced: number;
  };
}

const statusClassNames: Record<CaptureQueueStatus, string> = {
  draft: "text-muted-foreground",
  failed: "text-destructive",
  pending_upload: "text-warning",
  synced: "text-success",
  uploaded: "text-primary",
  uploading: "text-primary",
};

const CaptureQueuePanel = ({
  error,
  isLoading,
  isOnline,
  onRemove,
  onRetry,
  records,
  summary,
}: CaptureQueuePanelProps) => {
  const t = useTranslations("capture.queue");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle>{t("title")}</CardTitle>
            <CardDescription>{t("description")}</CardDescription>
          </div>
          <Badge
            variant="outline"
            className={cn(isOnline ? "text-success" : "text-warning")}
          >
            {isOnline ? (
              <CoreWifi aria-hidden="true" />
            ) : (
              <CoreWifiSlash aria-hidden="true" />
            )}
            {isOnline ? t("online") : t("offline")}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <QueueCounter label={t("pending")} value={summary.pending} />
          <QueueCounter label={t("uploading")} value={summary.uploading} />
          <QueueCounter label={t("uploaded")} value={summary.uploaded} />
          <QueueCounter label={t("failed")} value={summary.failed} />
          <QueueCounter label={t("synced")} value={summary.synced} />
        </div>

        {error && <p className="text-xs/relaxed text-destructive">{error}</p>}

        {isLoading ? (
          <p className="text-xs/relaxed text-muted-foreground">
            {t("loading")}
          </p>
        ) : records.length === 0 ? (
          <div className="flex items-center gap-2 rounded-md border border-dashed border-border px-3 py-4 text-xs/relaxed text-muted-foreground">
            <CoreDatabase className="size-3.5" aria-hidden="true" />
            {t("empty")}
          </div>
        ) : (
          <div className="grid gap-2">
            {records.map((record) => (
              <article
                key={record.localCaptureId}
                className="grid gap-3 rounded-md border border-border bg-background px-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <CoreCloudArrowUp
                      className={cn(
                        "size-3.5 shrink-0",
                        statusClassNames[record.status],
                      )}
                      aria-hidden="true"
                    />
                    <p className="truncate text-xs font-semibold">
                      {record.description || t("untitled")}
                    </p>
                  </div>
                  <p className="mt-0.5 truncate text-[0.625rem] text-muted-foreground">
                    {record.localCaptureId}
                  </p>
                  {record.lastError && (
                    <p className="mt-1 truncate text-[0.625rem] text-destructive">
                      {record.lastError}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className={statusClassNames[record.status]}
                    >
                      {record.status === "synced" && (
                        <CoreCheck aria-hidden="true" />
                      )}
                      {t(`status.${record.status}`)}
                    </Badge>
                    <Badge variant="outline">
                      {t("events_count", { count: record.events.length })}
                    </Badge>
                    <Badge variant="outline">
                      {t("size_value", {
                        value: Math.round(record.size / 1024),
                      })}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:justify-end">
                  {record.status === "failed" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => {
                        void onRetry(record.localCaptureId);
                      }}
                    >
                      <CoreArrowsRotate aria-hidden="true" />
                      <span className="sr-only">{t("retry")}</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => {
                      void onRemove(record.localCaptureId);
                    }}
                  >
                    <CoreTrash aria-hidden="true" />
                    <span className="sr-only">{t("remove")}</span>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const QueueCounter = ({ label, value }: { label: string; value: number }) => (
  <div className="rounded-md border border-border bg-muted/20 px-3 py-2">
    <p className="text-[0.625rem] uppercase tracking-wide text-muted-foreground">
      {label}
    </p>
    <p className="text-sm font-semibold">{value}</p>
  </div>
);

export { CaptureQueuePanel };
