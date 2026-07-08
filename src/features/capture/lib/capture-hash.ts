import "server-only";

import { createHash } from "node:crypto";
import { stableStringify, type StableValue } from "./stable-stringify";

type HashInput = ArrayBuffer | Uint8Array | string;

interface CaptureProofHashInput {
  capturedAt: Date | string;
  deviceId?: null | string;
  gpsAccuracyM?: null | number;
  latitude: number;
  localCaptureId: string;
  longitude: number;
  organizationId: string;
  serverReceivedAt?: Date | null | string;
  sha256Original: string;
  userId: string;
}

const toBuffer = (input: HashInput) => {
  if (typeof input === "string") {
    return Buffer.from(input);
  }

  if (input instanceof ArrayBuffer) {
    return Buffer.from(input);
  }

  return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
};

const toIsoString = (date: Date | string) =>
  date instanceof Date ? date.toISOString() : new Date(date).toISOString();

const sha256Hex = (input: HashInput) =>
  createHash("sha256").update(toBuffer(input)).digest("hex");

const createCaptureProofPayload = ({
  capturedAt,
  deviceId,
  gpsAccuracyM,
  latitude,
  localCaptureId,
  longitude,
  organizationId,
  serverReceivedAt,
  sha256Original,
  userId,
}: CaptureProofHashInput) =>
  stableStringify({
    capturedAt: toIsoString(capturedAt),
    deviceId: deviceId ?? null,
    gpsAccuracyM: gpsAccuracyM ?? null,
    latitude,
    localCaptureId,
    longitude,
    organizationId,
    serverReceivedAt: serverReceivedAt
      ? toIsoString(serverReceivedAt)
      : null,
    sha256Original,
    userId,
  } satisfies StableValue);

const createCaptureProofHash = (input: CaptureProofHashInput) =>
  sha256Hex(createCaptureProofPayload(input));

export { createCaptureProofHash, createCaptureProofPayload, sha256Hex };
export type { CaptureProofHashInput, HashInput };
