"use client";

/* eslint-disable @next/next/no-img-element */

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useCaptureStore } from "../../store/capture.provider";
import { CaptureCameraControls } from "./capture-camera-controls";
import { CaptureCameraEmptyState } from "./capture-camera-empty-state";
import { CaptureCameraError } from "./capture-camera-error";

const CaptureCameraCard = () => {
  const t = useTranslations("capture");
  const bindVideoElement = useCaptureStore((state) => state.bindVideoElement);
  const preparationError = useCaptureStore((state) => state.preparationError);
  const cameraStatus = useCaptureStore((state) => state.cameraStatus);
  const capture = useCaptureStore((state) => state.preparedCapture);
  const isReviewingCapture = useCaptureStore((state) => state.isReviewingCapture);

  const isCameraReady = cameraStatus === "ready";
  const hasError = Boolean(preparationError) || "true";
  const showCapturePreview = isReviewingCapture && capture !== null;

  return (
    <section className="relative min-h-[505px] w-full overflow-hidden rounded-t-lg border border-border bg-card @4xl/capture-workspace:rounded-l-lg @4xl/capture-workspace:rounded-tr-none @4xl/capture-workspace:border-r-0">
      <video
        ref={bindVideoElement}
        className={cn(
          "h-full min-h-[24rem] w-full rounded-l-lg object-contain",
          (!isCameraReady || showCapturePreview) && "hidden",
        )}
        playsInline
        muted
      />

      {showCapturePreview ? (
        <>
          <img
            src={capture.previewUrl}
            alt={t("prepared.preview_alt")}
            className="absolute inset-0 h-full w-full object-contain"
          />
          <p
            role="status"
            aria-live="polite"
            className="absolute left-3 top-3 z-10 rounded-md bg-card/80 px-2 py-1 text-xs font-medium text-foreground backdrop-blur-sm"
          >
            {t("prepared.review_label")}
          </p>
        </>
      ) : (
        <>
          {hasError ? <CaptureCameraError /> : null}

          {!isCameraReady ? <CaptureCameraEmptyState /> : null}
        </>
      )}

      <CaptureCameraControls />
    </section>
  );
};

export { CaptureCameraCard };
