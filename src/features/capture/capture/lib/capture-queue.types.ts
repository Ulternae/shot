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
  organizationId: string;
  originalBlob: Blob;
  retryCount: number;
  sha256Original: string;
  size: number;
  status: CaptureQueueStatus;
  updatedAt: string;
  userId: string;
}

type CaptureQueueDraft = Omit<
  CaptureQueueRecord,
  "createdAt" | "lastError" | "retryCount" | "status" | "updatedAt"
>;

export type { CaptureQueueDraft, CaptureQueueRecord, CaptureQueueStatus };
