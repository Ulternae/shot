import { createBrowserCaptureProofHash, sha256Blob } from "./browser-capture-hash";
import type { CaptureQueueDraft } from "../types/capture-queue.types";
import type { CapturePosition } from "../types/capture.types";

interface CreateCaptureDraftInput {
  description: string;
  events: string[];
  organizationId: string;
  originalBlob: Blob;
  participantUserIds: string[];
  position: CapturePosition;
  userId: string;
}

const createCaptureDraft = async ({
  description,
  events,
  organizationId,
  originalBlob,
  participantUserIds,
  position,
  userId,
}: CreateCaptureDraftInput): Promise<CaptureQueueDraft> => {
  const localCaptureId = crypto.randomUUID();
  const capturedAt = new Date().toISOString();
  const sha256Original = await sha256Blob(originalBlob);
  const clientProofHash = await createBrowserCaptureProofHash({
    capturedAt,
    gpsAccuracyM: position.accuracy,
    latitude: position.latitude,
    localCaptureId,
    longitude: position.longitude,
    organizationId,
    sha256Original,
    userId,
  });

  return {
    capturedAt,
    clientProofHash,
    description: description.trim(),
    events: [...events],
    gpsAccuracyM: position.accuracy,
    latitude: position.latitude,
    localCaptureId,
    longitude: position.longitude,
    mimeType: originalBlob.type || "image/jpeg",
    organizationId,
    originalBlob,
    participantUserIds: [...new Set(participantUserIds)],
    sha256Original,
    size: originalBlob.size,
    userId,
  };
};

export { createCaptureDraft };
export type { CreateCaptureDraftInput };
