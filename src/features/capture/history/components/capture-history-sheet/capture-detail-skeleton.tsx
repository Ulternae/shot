"use client";

import type { ResponsiveBones } from "boneyard-js";
import { Skeleton } from "boneyard-js/react";
import captureHistoryDetailBonesJson from "@/features/capture/history/bones/capture-history-detail.bones.json";
import { CAPTURE_HISTORY_BONE_COLOR } from "../capture-history-skeleton.constants";

const captureHistoryDetailBones =
  captureHistoryDetailBonesJson as ResponsiveBones;

const getHeight = (breakpoint: number, fallback: number) =>
  captureHistoryDetailBones.breakpoints[breakpoint]?.height ?? fallback;

const sizingFrame = (
  <div aria-hidden="true">
    <div
      className="sm:hidden"
      style={{ height: getHeight(375, 951) }}
    />
    <div
      className="hidden sm:block"
      style={{ height: getHeight(640, 608) }}
    />
  </div>
);

const CaptureDetailSkeleton = () => (
  <Skeleton
    name="capture-history-detail"
    loading
    initialBones={captureHistoryDetailBones}
    select="viewport"
    color={CAPTURE_HISTORY_BONE_COLOR}
    darkColor={CAPTURE_HISTORY_BONE_COLOR}
    className="min-h-0 flex-1"
  >
    {sizingFrame}
  </Skeleton>
);

export { CaptureDetailSkeleton };
