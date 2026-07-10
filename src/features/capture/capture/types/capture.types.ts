import type { CaptureQueueDraft } from "./capture-queue.types";

type CapturePermissionStatus = "blocked" | "idle" | "ready" | "requesting";

interface CapturePosition {
  accuracy: number | null;
  latitude: number;
  longitude: number;
}

interface PreparedCapture extends Omit<CaptureQueueDraft, "originalBlob"> {
  previewUrl: string;
}

type CapturePreparationError =
  | "camera_not_ready"
  | "capture_failed"
  | "not_ready"
  | "queue_failed";

export type {
  CapturePermissionStatus,
  CapturePosition,
  CapturePreparationError,
  PreparedCapture,
};
