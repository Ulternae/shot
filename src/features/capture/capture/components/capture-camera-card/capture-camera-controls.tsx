"use client";

import { CoreCamera, CoreCameraSlash, CoreLocationDot } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useCaptureStore } from "../../hooks/use-capture-store";
import { cn } from "@/lib/utils";

const CaptureCameraControls = () => {
  const t = useTranslations("capture");
  const cameraStatus = useCaptureStore((state) => state.cameraStatus);
  const isPreparing = useCaptureStore((state) => state.isPreparing);
  const locationStatus = useCaptureStore((state) => state.locationStatus);
  const prepareCapture = useCaptureStore((state) => state.prepareCapture);
  const requestCamera = useCaptureStore((state) => state.requestCamera);
  const requestLocation = useCaptureStore((state) => state.requestLocation);

  const isCameraRequesting = cameraStatus === "requesting";
  const isLocationRequesting = locationStatus === "requesting";

  const activeCamera = cameraStatus === "ready";
  const activeLocation = locationStatus === "ready";

  const canTakePhoto = activeCamera && activeLocation;

  return (
    <div className="absolute bottom-0 right-0 flex w-fit flex-wrap justify-end gap-2 rounded-tl-lg bg-card/40 p-2 backdrop-blur-lg">
      <Button
        type="button"
        variant="secondary"
        className={cn("gap-1", activeCamera && "text-success bg-success-foreground disabled:opacity-100")}
        disabled={isCameraRequesting || activeCamera}
        onClick={() => void requestCamera()}
      >
        {activeCamera ? (
          <CoreCamera className="size-3.5" aria-hidden="true" />
        ) : (
          <CoreCameraSlash className="size-3.5" aria-hidden="true" />
        )}
        {!activeCamera && <span>{isCameraRequesting ? t("camera.requesting") : t("camera.request")}</span>}
      </Button>
      <Button
        type="button"
        variant="secondary"
        className={cn("gap-1", activeLocation && "text-success bg-success-foreground disabled:opacity-100")}
        disabled={isLocationRequesting || activeLocation}
        onClick={requestLocation}
      >
        <CoreLocationDot className="size-3.5" aria-hidden="true" />
        {!activeLocation && <span>{isLocationRequesting ? t("location.requesting") : t("location.request")}</span>}
      </Button>
      <Button
        type="button"
        className="gap-1"
        disabled={!canTakePhoto || isPreparing}
        onClick={() => void prepareCapture()}
      >
        <CoreCamera className="size-3.5" aria-hidden="true" />
        <span>{isPreparing ? t("actions.preparing") : t("actions.take_photo")}</span>
      </Button>
    </div>
  );
};

export { CaptureCameraControls };
