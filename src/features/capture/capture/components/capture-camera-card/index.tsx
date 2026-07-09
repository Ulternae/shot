import { useCallback, useRef, useState } from "react";
import { CaptureCameraCardActions } from "./capture-camera-card-actions";
import { CaptureCameraCardPermissions } from "./capture-camera-card-permissions";
import { cn } from "@/lib/utils";

type PermissionStatus = "blocked" | "idle" | "ready" | "requesting";

const captureVideoConstraints: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: "environment" },
  },
};

const stopStream = (stream: MediaStream | null) => {
  stream?.getTracks().forEach((track) => track.stop());
};

const CaptureCameraCard = () => {
  const [cameraStatus, setCameraStatus] = useState<PermissionStatus>("idle");
  const [captureError, setCaptureError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const requestCamera = useCallback(async () => {
    setCaptureError(null);
    setCameraStatus("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia(
        captureVideoConstraints,
      );

      stopStream(streamRef.current);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraStatus("ready");
    } catch {
      setCameraStatus("blocked");
    }
  }, []);

  const isCameraReady = cameraStatus === "ready";

  return (
    <div className="bg-card w-full border-border border border-r-0 rounded-l-lg p-2 relative">
      <video
        ref={videoRef}
        className={cn(
          "h-full w-full object-contain rounded-lg",
          !isCameraReady && "hidden",
        )}
        playsInline
        muted
      />

      {!isCameraReady && (
        <>
          <CaptureCameraCardPermissions />
        </>
      )}
      <CaptureCameraCardActions requestCamera={requestCamera} />
    </div>
  );
};

export { CaptureCameraCard };
