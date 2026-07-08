import "server-only";

import type { CaptureEventType } from "@prisma/client";
import { sha256Hex } from "./capture-hash";
import { stableStringify, type StableValue } from "./stable-stringify";

interface CaptureEventHashInput {
  actorUserId?: null | string;
  createdAt: Date | string;
  eventData?: null | StableValue | string;
  eventType: CaptureEventType;
  organizationId: string;
  photoCaptureId: string;
  prevEventHash?: null | string;
}

const toIsoString = (date: Date | string) =>
  date instanceof Date ? date.toISOString() : new Date(date).toISOString();

const serializeCaptureEventData = (
  eventData: CaptureEventHashInput["eventData"],
) => {
  if (eventData === undefined || eventData === null) {
    return null;
  }

  return typeof eventData === "string"
    ? eventData
    : stableStringify(eventData);
};

const createCaptureEventHashPayload = ({
  actorUserId,
  createdAt,
  eventData,
  eventType,
  organizationId,
  photoCaptureId,
  prevEventHash,
}: CaptureEventHashInput) =>
  stableStringify({
    actorUserId: actorUserId ?? null,
    createdAt: toIsoString(createdAt),
    eventData: serializeCaptureEventData(eventData),
    eventType,
    organizationId,
    photoCaptureId,
    prevEventHash: prevEventHash ?? null,
  });

const createCaptureEventHash = (input: CaptureEventHashInput) =>
  sha256Hex(createCaptureEventHashPayload(input));

export {
  createCaptureEventHash,
  createCaptureEventHashPayload,
  serializeCaptureEventData,
};
export type { CaptureEventHashInput };
