"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  listCaptureQueueRecords,
  markCaptureQueueRecordFailed,
  markCaptureQueueRecordUploading,
  markCaptureQueueRecordUploadRequested,
  putCaptureQueueRecord,
  removeCaptureQueueRecord,
  retryCaptureQueueRecord,
  type CaptureQueueScope,
} from "@/features/capture/capture/lib/capture-queue-db";
import { requestCaptureUploadAction } from "@/features/capture/capture/actions/request-capture-upload/request-capture-upload.server";
import type {
  CaptureQueueDraft,
  CaptureQueueRecord,
} from "@/features/capture/capture/lib/capture-queue.types";
import { FORM_STATUS } from "@/lib/forms/form-status";

const subscribeOnlineStatus = (onStoreChange: () => void) => {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);

  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
};

const getOnlineSnapshot = () => navigator.onLine;
const getOnlineServerSnapshot = () => true;

const useCaptureQueue = ({ organizationId, userId }: CaptureQueueScope) => {
  const [records, setRecords] = useState<CaptureQueueRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getOnlineServerSnapshot,
  );
  const [error, setError] = useState<null | string>(null);
  const activeSyncIdsRef = useRef(new Set<string>());

  const loadRecords = useCallback(async () => {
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
    void loadRecords();
  }, [loadRecords]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    await loadRecords();
  }, [loadRecords]);

  const syncPendingUploads = useCallback(async () => {
    if (!isOnline) {
      return;
    }

    const pendingRecords = records.filter(
      (record) =>
        record.status === "pending_upload" &&
        !activeSyncIdsRef.current.has(record.localCaptureId),
    );

    for (const record of pendingRecords) {
      activeSyncIdsRef.current.add(record.localCaptureId);

      try {
        const uploadingRecord = await markCaptureQueueRecordUploading(
          record.localCaptureId,
        );

        if (uploadingRecord) {
          setRecords((currentRecords) =>
            currentRecords.map((item) =>
              item.localCaptureId === uploadingRecord.localCaptureId
                ? uploadingRecord
                : item,
            ),
          );
        }

        const state = await requestCaptureUploadAction({
          capturedAt: record.capturedAt,
          clientProofHash: record.clientProofHash,
          createdOfflineAt: record.createdAt,
          description: record.description,
          events: record.events,
          fileSize: record.size,
          gpsAccuracyM: record.gpsAccuracyM,
          latitude: record.latitude,
          localCaptureId: record.localCaptureId,
          longitude: record.longitude,
          mimeType: record.mimeType,
          organizationId: record.organizationId,
          sha256Original: record.sha256Original,
        });

        if (state.status !== FORM_STATUS.SUCCESS || !state.data) {
          const failedRecord = await markCaptureQueueRecordFailed({
            error: state.formError ?? "REQUEST_CAPTURE_UPLOAD_FAILED",
            localCaptureId: record.localCaptureId,
          });

          if (failedRecord) {
            setRecords((currentRecords) =>
              currentRecords.map((item) =>
                item.localCaptureId === failedRecord.localCaptureId
                  ? failedRecord
                  : item,
              ),
            );
          }

          continue;
        }

        const uploadRequestedRecord =
          await markCaptureQueueRecordUploadRequested({
            headers: state.data.headers,
            localCaptureId: record.localCaptureId,
            photoCaptureId: state.data.photoCaptureId,
            publicId: state.data.publicId,
            s3KeyOriginal: state.data.s3KeyOriginal,
            uploadUrl: state.data.uploadUrl,
          });

        if (uploadRequestedRecord) {
          setRecords((currentRecords) =>
            currentRecords.map((item) =>
              item.localCaptureId === uploadRequestedRecord.localCaptureId
                ? uploadRequestedRecord
                : item,
            ),
          );
        }
      } catch (cause) {
        const failedRecord = await markCaptureQueueRecordFailed({
          error: cause instanceof Error ? cause.message : "SYNC_FAILED",
          localCaptureId: record.localCaptureId,
        });

        if (failedRecord) {
          setRecords((currentRecords) =>
            currentRecords.map((item) =>
              item.localCaptureId === failedRecord.localCaptureId
                ? failedRecord
                : item,
            ),
          );
        }
      } finally {
        activeSyncIdsRef.current.delete(record.localCaptureId);
      }
    }
  }, [isOnline, records]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void syncPendingUploads();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [syncPendingUploads]);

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
      readyToUpload: records.filter((record) => record.status === "uploading")
        .length,
      synced: records.filter((record) => record.status === "synced").length,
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
