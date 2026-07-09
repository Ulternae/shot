"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  listCaptureQueueRecords,
  putCaptureQueueRecord,
  removeCaptureQueueRecord,
  retryCaptureQueueRecord,
  type CaptureQueueScope,
} from "@/features/capture/capture/lib/capture-queue-db";
import type {
  CaptureQueueDraft,
  CaptureQueueRecord,
} from "@/features/capture/capture/lib/capture-queue.types";

const getOnlineState = () =>
  typeof navigator === "undefined" ? true : navigator.onLine;

const useCaptureQueue = ({ organizationId, userId }: CaptureQueueScope) => {
  const [records, setRecords] = useState<CaptureQueueRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(getOnlineState);
  const [error, setError] = useState<null | string>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);

    try {
      setRecords(await listCaptureQueueRecords({ organizationId, userId }));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Capture queue failed.");
    } finally {
      setIsLoading(false);
    }
  }, [organizationId, userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const handleOnlineChange = () => {
      setIsOnline(getOnlineState());
      void refresh();
    };

    window.addEventListener("online", handleOnlineChange);
    window.addEventListener("offline", handleOnlineChange);

    return () => {
      window.removeEventListener("online", handleOnlineChange);
      window.removeEventListener("offline", handleOnlineChange);
    };
  }, [refresh]);

  const enqueueCapture = useCallback(
    async (draft: CaptureQueueDraft) => {
      const record = await putCaptureQueueRecord(draft);

      setRecords((currentRecords) => [
        record,
        ...currentRecords.filter(
          (item) => item.localCaptureId !== record.localCaptureId,
        ),
      ]);
      setError(null);

      return record;
    },
    [],
  );

  const retryCapture = useCallback(async (localCaptureId: string) => {
    const record = await retryCaptureQueueRecord(localCaptureId);

    if (!record) {
      return;
    }

    setRecords((currentRecords) =>
      currentRecords.map((item) =>
        item.localCaptureId === localCaptureId ? record : item,
      ),
    );
  }, []);

  const removeCapture = useCallback(async (localCaptureId: string) => {
    await removeCaptureQueueRecord(localCaptureId);
    setRecords((currentRecords) =>
      currentRecords.filter((item) => item.localCaptureId !== localCaptureId),
    );
  }, []);

  const summary = useMemo(
    () => ({
      failed: records.filter((record) => record.status === "failed").length,
      pending: records.filter((record) => record.status === "pending_upload")
        .length,
      synced: records.filter((record) => record.status === "synced").length,
      uploading: records.filter((record) => record.status === "uploading")
        .length,
    }),
    [records],
  );

  return {
    enqueueCapture,
    error,
    isLoading,
    isOnline,
    records,
    refresh,
    removeCapture,
    retryCapture,
    summary,
  };
};

export { useCaptureQueue };
