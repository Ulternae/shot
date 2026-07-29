import type { CaptureEventType } from "@prisma/client";

interface CaptureHistoryTag {
  name: string;
  slug: string;
}

interface CaptureHistoryParticipant {
  email: string;
  id: string;
  image: null | string;
  name: string;
}

interface CaptureHistoryEvent {
  actorUser: null | {
    email: string;
    name: string;
  };
  createdAt: Date;
  eventHash: string;
  eventType: CaptureEventType;
  id: string;
  prevEventHash: null | string;
}

interface CaptureHistoryItem {
  capturedAt: Date;
  description: null | string;
  eventCount: number;
  formattedLocation: null | string;
  participantCount: number;
  publicId: string;
  user: {
    email: string;
    name: string;
  };
}

interface CaptureHistoryDetail {
  capturedAt: Date;
  clientProofHash: null | string;
  clientSha256Original: null | string;
  description: null | string;
  device: null | {
    name: null | string;
    platform: null | string;
  };
  events: CaptureHistoryEvent[];
  fileSize: null | number;
  formattedLocation: null | string;
  gpsAccuracyM: null | number;
  latitude: number;
  longitude: number;
  mimeType: null | string;
  participants: CaptureHistoryParticipant[];
  publicId: string;
  sealedAt: null | Date;
  serverProofHash: null | string;
  serverSha256Original: null | string;
  syncedAt: null | Date;
  tags: CaptureHistoryTag[];
  user: {
    email: string;
    name: string;
  };
}

interface CaptureHistoryPageData {
  captures: CaptureHistoryItem[];
  memberId: null | string;
  members: CaptureHistoryParticipant[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  search: string;
}

type CaptureHistoryActionError =
  | "IMAGE_UNAVAILABLE"
  | "NOT_FOUND"
  | "UNAUTHORIZED";

type CaptureHistoryActionResult<TData> =
  | {
      data: null;
      error: CaptureHistoryActionError;
    }
  | {
      data: TData;
      error: null;
    };

export type {
  CaptureHistoryActionError,
  CaptureHistoryActionResult,
  CaptureHistoryDetail,
  CaptureHistoryEvent,
  CaptureHistoryItem,
  CaptureHistoryPageData,
  CaptureHistoryParticipant,
  CaptureHistoryTag,
};
