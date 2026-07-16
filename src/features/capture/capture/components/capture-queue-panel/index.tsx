"use client";

import { useCaptureQueueContext } from "../../store/capture.provider";
import { CaptureQueueHeader } from "./capture-queue-header";
import { CaptureQueueList } from "./capture-queue-list";
import { CaptureQueueSummary } from "./capture-queue-summary";

const CaptureQueuePanel = () => {
  const { error, isLoading, isOnline, records, removeCapture, retryCapture, summary } = useCaptureQueueContext();

  return (
    <section className="contents">
      <CaptureQueueHeader isOnline={isOnline} />

      <div className="flex flex-col gap-4">
        <CaptureQueueSummary summary={summary} />
        <CaptureQueueList
          error={error}
          isLoading={isLoading}
          records={records}
          removeCapture={removeCapture}
          retryCapture={retryCapture}
        />
      </div>
    </section>
  );
};

export { CaptureQueuePanel };
