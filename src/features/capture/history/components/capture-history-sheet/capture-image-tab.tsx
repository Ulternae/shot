"use client";

import { CoreArrowsRotate, CoreImage } from "@zcorvus/core-react";
import type { ResponsiveBones } from "boneyard-js";
import { Skeleton } from "boneyard-js/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import captureHistoryImageBonesJson from "@/features/capture/history/bones/capture-history-image.bones.json";
import { CAPTURE_HISTORY_BONE_COLOR } from "../capture-history-skeleton.constants";
import { CaptureImagePreview } from "./capture-image-preview";

const captureHistoryImageBones = captureHistoryImageBonesJson as ResponsiveBones;

const getHeight = (breakpoint: number, fallback: number) =>
  captureHistoryImageBones.breakpoints[breakpoint]?.height ?? fallback;

const sizingFrame = (
  <div aria-hidden="true">
    <div
      className="sm:hidden"
      style={{ height: getHeight(375, 288) }}
    />
    <div
      className="hidden sm:block lg:hidden"
      style={{ height: getHeight(640, 298) }}
    />
    <div
      className="hidden lg:block"
      style={{ height: getHeight(1024, 352) }}
    />
  </div>
);

type CaptureImageState =
  | {
      imageUrl: null;
      status: "idle" | "loading";
    }
  | {
      imageUrl: null;
      status: "error";
    }
  | {
      imageUrl: null | string;
      status: "success";
    };

const CaptureImageTab = ({
  imageState,
  onRetry,
}: {
  imageState: CaptureImageState;
  onRetry: () => void;
}) => {
  const t = useTranslations("capture.history");

  if (imageState.status === "idle" || imageState.status === "loading") {
    return (
      <div className="grid gap-3" role="status">
        <Skeleton
          name="capture-history-image"
          loading
          initialBones={captureHistoryImageBones}
          select="viewport"
          color={CAPTURE_HISTORY_BONE_COLOR}
          darkColor={CAPTURE_HISTORY_BONE_COLOR}
        >
          {sizingFrame}
        </Skeleton>
        <p className="text-center text-xs text-muted-foreground">
          {t("image_loading")}
        </p>
      </div>
    );
  }

  if (imageState.status === "error") {
    return (
      <div className="grid min-h-72 place-items-center rounded-lg border border-dashed border-border px-6 text-center">
        <div className="grid max-w-sm justify-items-center gap-3">
          <CoreImage className="size-5 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">{t("image_error")}</p>
            <p className="mt-1 text-xs/relaxed text-muted-foreground">
              {t("image_error_description")}
            </p>
          </div>
          <Button type="button" variant="outline" onClick={onRetry}>
            <CoreArrowsRotate aria-hidden="true" />
            {t("retry_image")}
          </Button>
        </div>
      </div>
    );
  }

  if (!imageState.imageUrl) {
    return (
      <div className="grid min-h-72 place-items-center rounded-lg border border-dashed border-border px-6 text-center text-xs/relaxed text-muted-foreground">
        <div className="grid justify-items-center gap-3">
          <CoreImage className="size-5" aria-hidden="true" />
          {t("preview_unavailable")}
        </div>
      </div>
    );
  }

  return (
    <CaptureImagePreview
      imageUrl={imageState.imageUrl}
      alt={t("preview_alt")}
    />
  );
};

export { CaptureImageTab };
export type { CaptureImageState };
