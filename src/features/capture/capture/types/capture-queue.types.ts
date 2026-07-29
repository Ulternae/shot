type CaptureQueueStatus =
  | "draft"
  | "failed"
  | "pending_upload"
  | "synced"
  | "uploaded"
  | "uploading";

interface CaptureQueueRecord {
  capturedAt: string;
  clientProofHash: string;
  createdAt: string;
  description: string;
  events: string[];
  gpsAccuracyM: null | number;
  lastError: null | string;
  latitude: number;
  localCaptureId: string;
  longitude: number;
  mimeType: string;
  organizationId: string;
  originalBlob: Blob;
  participantUserIds: string[];
  photoCaptureId?: null | string;
  publicId?: null | string;
  retryCount: number;
  s3KeyOriginal?: null | string;
  sealedAt?: null | string;
  serverProofHash?: null | string;
  serverSha256Original?: null | string;
  sha256Original: string;
  size: number;
  status: CaptureQueueStatus;
  syncedAt?: null | string;
  uploadHeaders?: null | Record<string, string>;
  uploadRequestedAt?: null | string;
  uploadUrl?: null | string;
  updatedAt: string;
  userId: string;
}

interface CaptureQueueScope {
  organizationId: string;
  userId: string;
}

type CaptureQueueDraft = Omit<
  CaptureQueueRecord,
  "createdAt" | "lastError" | "retryCount" | "status" | "updatedAt"
>;

export type {
  CaptureQueueDraft,
  CaptureQueueRecord,
  CaptureQueueScope,
  CaptureQueueStatus,
};
