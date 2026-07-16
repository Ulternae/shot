"use client";

import { CoreArrowsRotate, CoreCircleInfo } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getCaptureHistoryDetail } from "@/features/capture/history/actions/get-capture-history-detail.server";
import { getCaptureHistoryImage } from "@/features/capture/history/actions/get-capture-history-image.server";
import type { CaptureHistoryDetail } from "@/features/capture/history/types/capture-history.types";
import { CaptureDetailSkeleton } from "./capture-detail-skeleton";
import { CaptureHistoryDetailContent } from "./capture-history-detail-content";
import type { CaptureImageState } from "./capture-image-tab";

type CaptureDetailState =
  | {
      capture: null;
      status: "idle" | "loading";
    }
  | {
      capture: null;
      status: "error";
    }
  | {
      capture: CaptureHistoryDetail;
      status: "success";
    };

const INITIAL_DETAIL_STATE: CaptureDetailState = {
  capture: null,
  status: "idle",
};

const INITIAL_IMAGE_STATE: CaptureImageState = {
  imageUrl: null,
  status: "idle",
};

const CaptureHistorySheetBody = ({ publicId }: { publicId: string }) => {
  const t = useTranslations("capture.history");
  const requestSequenceRef = useRef(0);
  const [detailState, setDetailState] =
    useState<CaptureDetailState>(INITIAL_DETAIL_STATE);
  const [imageState, setImageState] =
    useState<CaptureImageState>(INITIAL_IMAGE_STATE);

  const loadImage = useCallback(
    async (capturePublicId: string, requestSequence: number) => {
      setImageState({ imageUrl: null, status: "loading" });

      try {
        const result = await getCaptureHistoryImage({
          publicId: capturePublicId,
        });

        if (requestSequence !== requestSequenceRef.current) {
          return;
        }

        if (result.error) {
          setImageState({ imageUrl: null, status: "error" });
          return;
        }

        setImageState({
          imageUrl: result.data.imageUrl,
          status: "success",
        });
      } catch {
        if (requestSequence === requestSequenceRef.current) {
          setImageState({ imageUrl: null, status: "error" });
        }
      }
    },
    [],
  );

  const loadDetail = useCallback(
    async (capturePublicId: string) => {
      const requestSequence = requestSequenceRef.current + 1;
      requestSequenceRef.current = requestSequence;

      try {
        const result = await getCaptureHistoryDetail({
          publicId: capturePublicId,
        });

        if (requestSequence !== requestSequenceRef.current) {
          return;
        }

        if (result.error) {
          setDetailState({ capture: null, status: "error" });
          return;
        }

        setDetailState({
          capture: result.data,
          status: "success",
        });

        void loadImage(capturePublicId, requestSequence);
      } catch {
        if (requestSequence === requestSequenceRef.current) {
          setDetailState({ capture: null, status: "error" });
        }
      }
    },
    [loadImage],
  );

  useEffect(() => {
    const requestSequence = requestSequenceRef.current + 1;
    requestSequenceRef.current = requestSequence;

    void getCaptureHistoryDetail({ publicId })
      .then((result) => {
        if (requestSequence !== requestSequenceRef.current) {
          return;
        }

        if (result.error) {
          setDetailState({ capture: null, status: "error" });
          return;
        }

        setDetailState({
          capture: result.data,
          status: "success",
        });

        void loadImage(publicId, requestSequence);
      })
      .catch(() => {
        if (requestSequence === requestSequenceRef.current) {
          setDetailState({ capture: null, status: "error" });
        }
      });

    return () => {
      requestSequenceRef.current += 1;
    };
  }, [loadImage, publicId]);

  const retryDetail = useCallback(() => {
    setDetailState({ capture: null, status: "loading" });
    setImageState(INITIAL_IMAGE_STATE);
    void loadDetail(publicId);
  }, [loadDetail, publicId]);

  const retryImage = useCallback(() => {
    void loadImage(publicId, requestSequenceRef.current);
  }, [loadImage, publicId]);

  const capture =
    detailState.status === "success" ? detailState.capture : null;

  return (
    <>
      <SheetHeader className="border-b border-border pr-16">
        <SheetTitle className="truncate">
          {capture?.description || t("untitled")}
        </SheetTitle>
        <SheetDescription className="truncate font-mono text-[0.6875rem]">
          {publicId}
        </SheetDescription>
      </SheetHeader>

      {detailState.status === "idle" || detailState.status === "loading" ? (
        <div className="min-h-0 flex-1 overflow-y-auto pt-5" role="status">
          <span className="sr-only">{t("detail_loading")}</span>
          <CaptureDetailSkeleton />
        </div>
      ) : detailState.status === "error" ? (
        <div className="grid min-h-0 flex-1 place-items-center px-6 py-10 text-center">
          <div className="grid max-w-sm justify-items-center gap-3">
            <CoreCircleInfo
              className="size-5 text-destructive"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium text-foreground">
                {t("detail_error")}
              </p>
              <p className="mt-1 text-xs/relaxed text-muted-foreground">
                {t("detail_error_description")}
              </p>
            </div>
            <Button type="button" variant="outline" onClick={retryDetail}>
              <CoreArrowsRotate aria-hidden="true" />
              {t("retry_detail")}
            </Button>
          </div>
        </div>
      ) : capture ? (
        <CaptureHistoryDetailContent
          capture={capture}
          imageState={imageState}
          onRetryImage={retryImage}
          publicId={publicId}
        />
      ) : null}
    </>
  );
};

export { CaptureHistorySheetBody };
