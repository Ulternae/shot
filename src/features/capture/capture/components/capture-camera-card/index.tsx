"use client";

import { cn } from "@/lib/utils";
import { useCaptureStore } from "../../store/capture.provider";
import { CaptureCameraControls } from "./capture-camera-controls";
import { CaptureCameraEmptyState } from "./capture-camera-empty-state";
import { CaptureCameraError } from "./capture-camera-error";

const CaptureCameraCard = () => {
  const bindVideoElement = useCaptureStore((state) => state.bindVideoElement);
  const preparationError = useCaptureStore((state) => state.preparationError);
  const cameraStatus = useCaptureStore((state) => state.cameraStatus);

  const isCameraReady = cameraStatus === "ready";
  const hasError = Boolean(preparationError) || "true";

  return (
    <section className="relative min-h-[26rem] w-full overflow-hidden rounded-t-lg border border-border bg-card @4xl/capture-workspace:rounded-l-lg @4xl/capture-workspace:rounded-tr-none @4xl/capture-workspace:border-r-0">
      <video
        ref={bindVideoElement}
        className={cn("h-full min-h-[24rem] w-full rounded-l-lg object-contain", !isCameraReady && "hidden")}
        playsInline
        muted
      />

      {hasError ? <CaptureCameraError /> : null}

      {!isCameraReady ? <CaptureCameraEmptyState /> : null}

      <CaptureCameraControls />
    </section>
  );
};

export { CaptureCameraCard };
