import type { CapturePreparationError } from "../types/capture.types";

const openCamera = (video: MediaTrackConstraints) =>
  navigator.mediaDevices.getUserMedia({ audio: false, video });

const openOtherCamera = async ({ facingMode, deviceId }: MediaTrackSettings) => {
  const target = facingMode === "environment" ? "user" : "environment";
  try {
    const stream = await openCamera({ facingMode: { exact: target } });
    const settings = stream.getVideoTracks()[0].getSettings();
    if ((!deviceId || settings.deviceId !== deviceId) &&
        (!settings.facingMode || settings.facingMode === target)) {
      return stream;
    }
    stopMediaStream(stream);
  } catch (error) {
    if (facingMode || !deviceId) throw error;
  }

  // Some browsers expose camera IDs but omit or ignore facingMode.
  if (deviceId) {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cameras = devices.filter((device) => device.kind === "videoinput" && device.deviceId);
    const current = cameras.findIndex((camera) => camera.deviceId === deviceId);
    if (current >= 0 && cameras.length > 1) {
      const next = cameras[(current + 1) % cameras.length];
      return openCamera({ deviceId: { exact: next.deviceId } });
    }
  }
  throw new Error("No other camera available");
};

class CaptureMediaError extends Error {
  code: CapturePreparationError;

  constructor(code: CapturePreparationError) {
    super(code);
    this.code = code;
  }
}

const stopMediaStream = (stream: MediaStream | null) => {
  stream?.getTracks().forEach((track) => track.stop());
};

const canvasToJpegBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new CaptureMediaError("capture_failed"));
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      0.92,
    );
  });

const captureVideoFrame = async (video: HTMLVideoElement | null) => {
  if (!video?.videoWidth || !video.videoHeight) {
    throw new CaptureMediaError("camera_not_ready");
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new CaptureMediaError("capture_failed");
  }

  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  return canvasToJpegBlob(canvas);
};

export {
  openCamera,
  openOtherCamera,
  CaptureMediaError,
  captureVideoFrame,
  stopMediaStream,
};
