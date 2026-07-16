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
    <>
      {error ? <p className="text-xs/relaxed text-destructive">{error}</p> : null}

      {isLoading ? (
        <p className="text-xs/relaxed text-muted-foreground">{t("loading")}</p>
      ) : records.length === 0 ? (
        <div className="flex items-center gap-2 rounded-md border border-dashed border-border px-3 py-4 text-xs/relaxed text-muted-foreground">
          <CoreDatabase className="size-3.5" aria-hidden="true" />
          {t("empty")}
        </div>
      ) : (
        <div className="grid gap-2">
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
    </>
  );
};

export { CaptureQueueList };
export type { CaptureQueueListProps };
