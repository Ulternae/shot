import type {
  CaptureQueueDraft,
  CaptureQueueRecord,
  CaptureQueueScope,
} from "@/features/capture/capture/types/capture-queue.types";

const CAPTURE_QUEUE_DATABASE_NAME = "shot-capture-queue";
const CAPTURE_QUEUE_DATABASE_VERSION = 1;
const CAPTURE_QUEUE_STORE_NAME = "captures";

const requestToPromise = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const openCaptureQueueDatabase = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(CAPTURE_QUEUE_DATABASE_NAME, CAPTURE_QUEUE_DATABASE_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const database = request.result;

      if (database.objectStoreNames.contains(CAPTURE_QUEUE_STORE_NAME)) {
        return;
      }

      const store = database.createObjectStore(CAPTURE_QUEUE_STORE_NAME, {
        keyPath: "localCaptureId",
      });

      store.createIndex("organizationId", "organizationId", {
        unique: false,
      });
      store.createIndex("organizationId_userId", ["organizationId", "userId"], {
        unique: false,
      });
      store.createIndex("status", "status", {
        unique: false,
      });
    };
  });

const getCaptureQueueStore = async (mode: IDBTransactionMode) => {
  const database = await openCaptureQueueDatabase();
  const transaction = database.transaction(CAPTURE_QUEUE_STORE_NAME, mode);

  transaction.oncomplete = () => database.close();
  transaction.onabort = () => database.close();
  transaction.onerror = () => database.close();

  return transaction.objectStore(CAPTURE_QUEUE_STORE_NAME);
};

const listCaptureQueueRecords = async ({ organizationId, userId }: CaptureQueueScope) => {
  const store = await getCaptureQueueStore("readonly");
  const records = await requestToPromise(store.getAll());

  return records
    .filter(
      (record): record is CaptureQueueRecord =>
        typeof record === "object" &&
        record !== null &&
        "organizationId" in record &&
        "userId" in record &&
        record.organizationId === organizationId &&
        record.userId === userId,
    )
    .map((record) => ({
      ...record,
      participantUserIds:
        Array.isArray(record.participantUserIds) && record.participantUserIds.length > 0
          ? record.participantUserIds
          : [record.userId],
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

const putCaptureQueueRecord = async (draft: CaptureQueueDraft) => {
  const now = new Date().toISOString();
  const store = await getCaptureQueueStore("readwrite");
  const existing = (await requestToPromise(store.get(draft.localCaptureId))) as CaptureQueueRecord | undefined;
  const record: CaptureQueueRecord = {
    ...draft,
    createdAt: existing?.createdAt ?? now,
    lastError: null,
    retryCount: existing?.retryCount ?? 0,
    status: "pending_upload",
    updatedAt: now,
  };

  await requestToPromise(store.put(record));

  return record;
};

const updateCaptureQueueRecord = async (
  localCaptureId: string,
  updater: (record: CaptureQueueRecord) => CaptureQueueRecord,
) => {
  const store = await getCaptureQueueStore("readwrite");
  const record = (await requestToPromise(store.get(localCaptureId))) as CaptureQueueRecord | undefined;

  if (!record) {
    return null;
  }

  const nextRecord = updater(record);
  await requestToPromise(store.put(nextRecord));

  return nextRecord;
};

const retryCaptureQueueRecord = (localCaptureId: string) =>
  updateCaptureQueueRecord(localCaptureId, (record) => ({
    ...record,
    lastError: null,
    retryCount: record.retryCount + 1,
    status: "pending_upload",
    updatedAt: new Date().toISOString(),
  }));

const markCaptureQueueRecordUploading = (localCaptureId: string) =>
  updateCaptureQueueRecord(localCaptureId, (record) => ({
    ...record,
    lastError: null,
    status: "uploading",
    updatedAt: new Date().toISOString(),
  }));

const markCaptureQueueRecordUploadRequested = ({
  headers,
  localCaptureId,
  photoCaptureId,
  publicId,
  s3KeyOriginal,
  uploadUrl,
}: {
  headers: Record<string, string>;
  localCaptureId: string;
  photoCaptureId: string;
  publicId: string;
  s3KeyOriginal: string;
  uploadUrl: string;
}) =>
  updateCaptureQueueRecord(localCaptureId, (record) => ({
    ...record,
    lastError: null,
    photoCaptureId,
    publicId,
    s3KeyOriginal,
    status: "uploading",
    updatedAt: new Date().toISOString(),
    uploadHeaders: headers,
    uploadRequestedAt: new Date().toISOString(),
    uploadUrl,
  }));

const markCaptureQueueRecordFailed = ({ error, localCaptureId }: { error: string; localCaptureId: string }) =>
  updateCaptureQueueRecord(localCaptureId, (record) => ({
    ...record,
    lastError: error,
    retryCount: record.retryCount + 1,
    status: "failed",
    updatedAt: new Date().toISOString(),
  }));

const markCaptureQueueRecordUploaded = (localCaptureId: string) =>
  updateCaptureQueueRecord(localCaptureId, (record) => ({
    ...record,
    lastError: null,
    status: "uploaded",
    updatedAt: new Date().toISOString(),
  }));

const markCaptureQueueRecordSynced = ({
  localCaptureId,
  sealedAt,
  serverProofHash,
  serverSha256Original,
  syncedAt,
}: {
  localCaptureId: string;
  sealedAt: string;
  serverProofHash: string;
  serverSha256Original: string;
  syncedAt: string;
}) =>
  updateCaptureQueueRecord(localCaptureId, (record) => ({
    ...record,
    lastError: null,
    sealedAt,
    serverProofHash,
    serverSha256Original,
    status: "synced",
    syncedAt,
    updatedAt: new Date().toISOString(),
  }));

const removeCaptureQueueRecord = async (localCaptureId: string) => {
  const store = await getCaptureQueueStore("readwrite");

  await requestToPromise(store.delete(localCaptureId));
};

export {
  listCaptureQueueRecords,
  markCaptureQueueRecordFailed,
  markCaptureQueueRecordSynced,
  markCaptureQueueRecordUploaded,
  markCaptureQueueRecordUploading,
  markCaptureQueueRecordUploadRequested,
  putCaptureQueueRecord,
  removeCaptureQueueRecord,
  retryCaptureQueueRecord,
};
