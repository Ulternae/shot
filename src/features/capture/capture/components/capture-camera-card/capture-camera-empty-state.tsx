"use client";

import { CoreCameraSlash } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { useCaptureStore } from "../../hooks/use-capture-store";

const CaptureCameraEmptyState = () => {
  const t = useTranslations("capture.camera");
  const status = useCaptureStore((state) => state.cameraStatus);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 pb-16 text-center">
      <span className="grid size-12 place-items-center rounded-lg bg-muted text-muted-foreground">
        <CoreCameraSlash className="size-5" aria-hidden="true" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-medium">{t("empty_title")}</p>
        <p className="text-xs/relaxed text-muted-foreground">
          {status === "blocked"
            ? t("blocked_description")
            : t("empty_description")}
        </p>
      </div>
    </div>
  );
};

export { CaptureCameraEmptyState };
