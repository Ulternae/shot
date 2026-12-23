"use client";

import { CoreCamera, CoreCameraSlash, CoreLocationDot } from "@zcorvus/core-react";
import { SwitchCamera } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCaptureStore } from "../../store/capture.provider";
import { cn } from "@/lib/utils";

const CaptureCameraControls = () => {
  const t = useTranslations("capture");
  const cameraStatus = useCaptureStore((state) => state.cameraStatus);
  const isPreparing = useCaptureStore((state) => state.isPreparing);
  const isReviewingCapture = useCaptureStore((state) => state.isReviewingCapture);
  const locationStatus = useCaptureStore((state) => state.locationStatus);
  const prepareCapture = useCaptureStore((state) => state.prepareCapture);
  const requestCamera = useCaptureStore((state) => state.requestCamera);
  const requestLocation = useCaptureStore((state) => state.requestLocation);
  const startNewCapture = useCaptureStore((state) => state.startNewCapture);

  const isCameraRequesting = cameraStatus === "requesting";
  const isLocationRequesting = locationStatus === "requesting";

  const activeCamera = cameraStatus === "ready";
  const activeLocation = locationStatus === "ready";

  const canTakePhoto = activeCamera && activeLocation;

  const handlePrepareCapture = async () => {
    const toastId = toast.loading(t("toasts.preparing"));
    const wasPrepared = await prepareCapture();

    if (wasPrepared) {
      toast.success(t("toasts.saved"), { id: toastId });
      return;
    }

    toast.error(t("toasts.error"), { id: toastId });
  };

  const handleStartNewCapture = () => {
    startNewCapture();
    toast.info(t("toasts.ready"));
  };

  if (isReviewingCapture) {
    return (
      <div className="absolute bottom-0 right-0 z-10 rounded-tl-lg bg-card/40 p-2 backdrop-blur-lg">
        <Button type="button" className="gap-1" onClick={handleStartNewCapture}>
          <CoreCamera className="size-3.5" aria-hidden="true" />
          <span>{t("actions.retake_photo")}</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="absolute bottom-0 right-0 z-10 flex w-fit flex-wrap items-center justify-end gap-2 rounded-tl-lg bg-card/40 p-2 backdrop-blur-lg">
      <Button
        type="button"
        variant="secondary"
        className={activeCamera ? "size-11" : "gap-1"}
        aria-label={activeCamera ? t("camera.switch") : undefined}
        title={activeCamera ? t("camera.switch") : undefined}
        disabled={isCameraRequesting || isPreparing}
        onClick={async () => {
          const opened = await requestCamera();
          if (activeCamera && !opened) toast.error(t("camera.switch_failed"));
        }}
      >
        {activeCamera ? (
          <SwitchCamera className="size-5" aria-hidden="true" />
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
        onClick={() => void handlePrepareCapture()}
      >
        <CoreCamera className="size-3.5" aria-hidden="true" />
        <span>{isPreparing ? t("actions.preparing") : t("actions.take_photo")}</span>
      </Button>
    </div>
  );
};

export { CaptureCameraControls };
