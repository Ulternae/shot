"use client";

import { useTranslations } from "next-intl";
import { CaptureImagePreview } from "@/features/capture/history/components/capture-history-sheet/capture-image-preview";
import { CAPTURE_HISTORY_IMAGE_FIXTURE } from "./capture-history-fixtures";

const CaptureHistoryImageFixture = () => {
  const t = useTranslations("capture.history");

  return (
    <CaptureImagePreview
      imageUrl={CAPTURE_HISTORY_IMAGE_FIXTURE}
      alt={t("preview_alt")}
    />
  );
};

export { CaptureHistoryImageFixture };
