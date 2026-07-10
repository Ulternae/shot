import type { CapturePreparationError } from "../types/capture.types";

const CAPTURE_VIDEO_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: "user" },
  },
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
  CAPTURE_VIDEO_CONSTRAINTS,
  CaptureMediaError,
  captureVideoFrame,
  stopMediaStream,
};
