"use client";

import { cn } from "@/lib/utils";
import { useCaptureStore } from "../../hooks/use-capture-store";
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
    <section className="relative min-h-[26rem] w-full overflow-hidden rounded-t-lg border border-border bg-card p-2 lg:rounded-l-lg lg:rounded-tr-none lg:border-r-0">
      <video
        ref={bindVideoElement}
        className={cn("h-full min-h-[24rem] w-full rounded-lg object-contain", !isCameraReady && "hidden")}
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
