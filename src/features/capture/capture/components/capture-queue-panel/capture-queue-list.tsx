"use client";

import { CoreDatabase } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import type { CaptureQueueRecord } from "../../types/capture-queue.types";
import { CaptureQueueItem } from "./capture-queue-item";

interface CaptureQueueListProps {
  error: null | string;
  isLoading: boolean;
  records: CaptureQueueRecord[];
  removeCapture: (localCaptureId: string) => Promise<void>;
  retryCapture: (localCaptureId: string) => Promise<void>;
}

const CaptureQueueList = ({
  error,
  isLoading,
  records,
  removeCapture,
  retryCapture,
}: CaptureQueueListProps) => {
  const t = useTranslations("capture.queue");

  return (
    <div className="flex h-72 min-h-0 flex-col gap-2" aria-busy={isLoading}>
      {error ? <p className="text-xs/relaxed text-destructive">{error}</p> : null}

      {isLoading ? (
        <p className="text-xs/relaxed text-muted-foreground">{t("loading")}</p>
      ) : records.length === 0 ? (
        <div className="flex items-center gap-2 rounded-md border border-dashed border-border px-3 py-4 text-xs/relaxed text-muted-foreground">
          <CoreDatabase className="size-3.5" aria-hidden="true" />
          {t("empty")}
        </div>
      ) : (
        <div className="no-scrollbar grid min-h-0 flex-1 content-start gap-2 overflow-y-auto overscroll-contain contain-content">
          {records.map((record) => (
            <CaptureQueueItem
              key={record.localCaptureId}
              record={record}
              removeCapture={removeCapture}
              retryCapture={retryCapture}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export { CaptureQueueList };
export type { CaptureQueueListProps };
