"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  listCaptureQueueRecords,
  markCaptureQueueRecordFailed,
  markCaptureQueueRecordSynced,
  markCaptureQueueRecordUploaded,
  markCaptureQueueRecordUploading,
  markCaptureQueueRecordUploadRequested,
  putCaptureQueueRecord,
  removeCaptureQueueRecord,
  retryCaptureQueueRecord,
} from "@/features/capture/capture/lib/capture-queue-db";
import { requestCaptureUploadAction } from "@/features/capture/capture/actions/request-capture-upload/request-capture-upload.server";
import type {
  CaptureQueueDraft,
  CaptureQueueRecord,
  CaptureQueueScope,
} from "@/features/capture/capture/types/capture-queue.types";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { confirmCaptureUploadAction } from "@/features/capture/capture/actions/confirm-capture-upload/confirm-capture-upload.server";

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

const getCaptureQueueErrorMessage = (cause: unknown) =>
  cause instanceof Error ? cause.message : "Capture queue failed.";

const useCaptureQueue = ({ organizationId, userId }: CaptureQueueScope) => {
  const scopeKey = JSON.stringify([organizationId, userId]);

  const [storedRecords, setStoredRecords] = useState<CaptureQueueRecord[]>([]);
  const [storedError, setStoredError] = useState<null | string>(null);
  const [loadedScopeKey, setLoadedScopeKey] = useState<null | string>(null);
  const [refreshingScopeKey, setRefreshingScopeKey] = useState<null | string>(null);

  const activeSyncIdsRef = useRef(new Set<string>());
  const loadRequestIdRef = useRef(0);

  const isOnline = useSyncExternalStore(subscribeOnlineStatus, getOnlineSnapshot, getOnlineServerSnapshot);

  const hasLoadedCurrentScope = loadedScopeKey === scopeKey;
  const records = useMemo(() => (hasLoadedCurrentScope ? storedRecords : []), [hasLoadedCurrentScope, storedRecords]);
  const error = hasLoadedCurrentScope ? storedError : null;
  const isLoading = !hasLoadedCurrentScope || refreshingScopeKey === scopeKey;

  const readRecords = useCallback(() => listCaptureQueueRecords({ organizationId, userId }), [organizationId, userId]);

  useEffect(() => {
    let cancelled = false;
    const requestId = ++loadRequestIdRef.current;

    void readRecords().then(
      (nextRecords) => {
        if (cancelled || requestId !== loadRequestIdRef.current) {
          return;
        }

        setStoredRecords(nextRecords);
        setStoredError(null);
        setLoadedScopeKey(scopeKey);
        setRefreshingScopeKey(null);
      },
      (cause: unknown) => {
        if (cancelled || requestId !== loadRequestIdRef.current) {
          return;
        }

        setStoredRecords([]);
        setStoredError(getCaptureQueueErrorMessage(cause));
        setLoadedScopeKey(scopeKey);
        setRefreshingScopeKey(null);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [readRecords, scopeKey]);

  const refresh = useCallback(async () => {
    const requestId = ++loadRequestIdRef.current;

    setRefreshingScopeKey(scopeKey);

    try {
      const nextRecords = await readRecords();

      if (requestId !== loadRequestIdRef.current) {
        return;
      }

      setStoredRecords(nextRecords);
      setStoredError(null);
      setLoadedScopeKey(scopeKey);
    } catch (cause: unknown) {
      if (requestId !== loadRequestIdRef.current) {
        return;
      }

      setStoredError(getCaptureQueueErrorMessage(cause));
      setLoadedScopeKey(scopeKey);
    } finally {
      if (requestId === loadRequestIdRef.current) {
        setRefreshingScopeKey(null);
      }
    }
  }, [readRecords, scopeKey]);

  const syncPendingUploads = useCallback(async () => {
    if (!isOnline) {
      return;
    }

    const syncableRecords = records.filter(
      (record) =>
        ["pending_upload", "uploaded", "uploading"].includes(record.status) &&
        !activeSyncIdsRef.current.has(record.localCaptureId),
    );

    for (const record of syncableRecords) {
      activeSyncIdsRef.current.add(record.localCaptureId);
      let currentRecord = record;

      try {
        if (currentRecord.status === "pending_upload") {
          const uploadingRecord = await markCaptureQueueRecordUploading(currentRecord.localCaptureId);

          if (uploadingRecord) {
            currentRecord = uploadingRecord;
            setStoredRecords((currentRecords) =>
              currentRecords.map((item) =>
                item.localCaptureId === uploadingRecord.localCaptureId ? uploadingRecord : item,
              ),
            );
          }

          const state = await requestCaptureUploadAction({
            capturedAt: currentRecord.capturedAt,
            clientProofHash: currentRecord.clientProofHash,
            createdOfflineAt: currentRecord.createdAt,
            description: currentRecord.description,
            events: currentRecord.events,
            fileSize: currentRecord.size,
            gpsAccuracyM: currentRecord.gpsAccuracyM,
            latitude: currentRecord.latitude,
            localCaptureId: currentRecord.localCaptureId,
            longitude: currentRecord.longitude,
            mimeType: currentRecord.mimeType,
            organizationId: currentRecord.organizationId,
            participantUserIds: currentRecord.participantUserIds,
            sha256Original: currentRecord.sha256Original,
          });

          if (state.status !== FORM_STATUS.SUCCESS || !state.data) {
            const failedRecord = await markCaptureQueueRecordFailed({
              error: state.formError ?? "REQUEST_CAPTURE_UPLOAD_FAILED",
              localCaptureId: currentRecord.localCaptureId,
            });

            if (failedRecord) {
              setStoredRecords((currentRecords) =>
                currentRecords.map((item) =>
                  item.localCaptureId === failedRecord.localCaptureId ? failedRecord : item,
                ),
              );
            }

            continue;
          }

          const uploadRequestedRecord = await markCaptureQueueRecordUploadRequested({
            headers: state.data.headers,
            localCaptureId: currentRecord.localCaptureId,
            photoCaptureId: state.data.photoCaptureId,
            publicId: state.data.publicId,
            s3KeyOriginal: state.data.s3KeyOriginal,
            uploadUrl: state.data.uploadUrl,
          });

          if (uploadRequestedRecord) {
            currentRecord = uploadRequestedRecord;
            setStoredRecords((currentRecords) =>
              currentRecords.map((item) =>
                item.localCaptureId === uploadRequestedRecord.localCaptureId ? uploadRequestedRecord : item,
              ),
            );
          }
        }

        if (currentRecord.status === "uploading") {
          if (!currentRecord.uploadUrl) {
            throw new Error("CAPTURE_UPLOAD_URL_MISSING");
          }

          const uploadResponse = await fetch(currentRecord.uploadUrl, {
            body: currentRecord.originalBlob,
            headers: currentRecord.uploadHeaders ?? {
              "Content-Type": currentRecord.mimeType,
            },
            method: "PUT",
          });

          if (!uploadResponse.ok) {
            throw new Error(`S3_UPLOAD_FAILED_${uploadResponse.status}`);
          }

          const uploadedRecord = await markCaptureQueueRecordUploaded(currentRecord.localCaptureId);

          if (uploadedRecord) {
            currentRecord = uploadedRecord;
            setStoredRecords((currentRecords) =>
              currentRecords.map((item) =>
                item.localCaptureId === uploadedRecord.localCaptureId ? uploadedRecord : item,
              ),
            );
          }
        }

        if (currentRecord.status === "uploaded") {
          if (!currentRecord.photoCaptureId) {
            throw new Error("CAPTURE_ID_MISSING");
          }

          const state = await confirmCaptureUploadAction({
            events: currentRecord.events,
            localCaptureId: currentRecord.localCaptureId,
            organizationId: currentRecord.organizationId,
            participantUserIds: currentRecord.participantUserIds,
            photoCaptureId: currentRecord.photoCaptureId,
          });

          if (state.status !== FORM_STATUS.SUCCESS || !state.data) {
            throw new Error(state.formError ?? "CONFIRM_CAPTURE_UPLOAD_FAILED");
          }

          const syncedRecord = await markCaptureQueueRecordSynced({
            localCaptureId: currentRecord.localCaptureId,
            sealedAt: state.data.sealedAt,
            serverProofHash: state.data.serverProofHash,
            serverSha256Original: state.data.serverSha256Original,
            syncedAt: state.data.syncedAt,
          });

          if (syncedRecord) {
            setStoredRecords((currentRecords) =>
              currentRecords.map((item) => (item.localCaptureId === syncedRecord.localCaptureId ? syncedRecord : item)),
            );
          }
        }
      } catch (cause) {
        const failedRecord = await markCaptureQueueRecordFailed({
          error: cause instanceof Error ? cause.message : "SYNC_FAILED",
          localCaptureId: record.localCaptureId,
        });

        if (failedRecord) {
          setStoredRecords((currentRecords) =>
            currentRecords.map((item) => (item.localCaptureId === failedRecord.localCaptureId ? failedRecord : item)),
          );
        }
      } finally {
        activeSyncIdsRef.current.delete(record.localCaptureId);
      }
    }
  }, [isOnline, records]);

  useEffect(() => {
    void syncPendingUploads();
  }, [syncPendingUploads]);

  const enqueueCapture = useCallback(async (draft: CaptureQueueDraft) => {
    const record = await putCaptureQueueRecord(draft);

    setStoredRecords((currentRecords) => [
      record,
      ...currentRecords.filter((item) => item.localCaptureId !== record.localCaptureId),
    ]);
    setStoredError(null);

    return record;
  }, []);

  const retryCapture = useCallback(async (localCaptureId: string) => {
    const record = await retryCaptureQueueRecord(localCaptureId);

    if (!record) {
      return;
    }

    setStoredRecords((currentRecords) =>
      currentRecords.map((item) => (item.localCaptureId === localCaptureId ? record : item)),
    );
  }, []);

  const removeCapture = useCallback(async (localCaptureId: string) => {
    await removeCaptureQueueRecord(localCaptureId);
    setStoredRecords((currentRecords) => currentRecords.filter((item) => item.localCaptureId !== localCaptureId));
  }, []);

  const summary = useMemo(
    () => ({
      failed: records.filter((record) => record.status === "failed").length,
      pending: records.filter((record) => record.status === "pending_upload").length,
      uploaded: records.filter((record) => record.status === "uploaded").length,
      uploading: records.filter((record) => record.status === "uploading").length,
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
export type CaptureQueueController = ReturnType<typeof useCaptureQueue>;
