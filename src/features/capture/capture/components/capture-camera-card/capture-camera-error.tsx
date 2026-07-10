"use client";

import { CoreCameraSlash } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { useCaptureStore } from "../../store/capture.provider";
import type { CapturePreparationError } from "../../types/capture.types";

const CaptureCameraError = () => {
  const preparationError = useCaptureStore((state) => state.preparationError);
  const t = useTranslations("capture");
  const tError = useTranslations("common.fields");

  const captureErrorMessages: Record<CapturePreparationError, string> = {
    camera_not_ready: t("errors.camera_not_ready"),
    capture_failed: t("errors.capture_failed"),
    not_ready: t("errors.not_ready"),
    queue_failed: t("errors.queue_failed"),
  };

  if (!preparationError) return null;

  const message = captureErrorMessages.camera_not_ready;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 pb-16 text-center">
      <span className="grid size-12 place-items-center rounded-lg bg-muted text-muted-foreground">
        <CoreCameraSlash className="size-5" aria-hidden="true" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-medium">{tError("error")}</p>
        <p className="text-xs/relaxed text-destructive">{message}</p>
      </div>
    </div>
  );
};

export { CaptureCameraError };
