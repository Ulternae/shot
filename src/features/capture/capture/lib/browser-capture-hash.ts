import { stableStringify, type StableValue } from "@/features/capture/lib/stable-stringify";

interface BrowserCaptureProofHashInput {
  capturedAt: string;
  gpsAccuracyM: null | number;
  latitude: number;
  localCaptureId: string;
  longitude: number;
  organizationId: string;
  sha256Original: string;
  userId: string;
}

const bufferToHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const sha256Blob = async (blob: Blob) => {
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());

  return bufferToHex(digest);
};

const sha256Text = async (value: string) => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );

  return bufferToHex(digest);
};

const createBrowserCaptureProofPayload = ({
  capturedAt,
  gpsAccuracyM,
  latitude,
  localCaptureId,
  longitude,
  organizationId,
  sha256Original,
  userId,
}: BrowserCaptureProofHashInput) =>
  stableStringify({
    capturedAt,
    deviceId: null,
    gpsAccuracyM,
    latitude,
    localCaptureId,
    longitude,
    organizationId,
    serverReceivedAt: null,
    sha256Original,
    userId,
  } satisfies StableValue);

const createBrowserCaptureProofHash = (input: BrowserCaptureProofHashInput) =>
  sha256Text(createBrowserCaptureProofPayload(input));

export {
  createBrowserCaptureProofHash,
  createBrowserCaptureProofPayload,
  sha256Blob,
};
export type { BrowserCaptureProofHashInput };
