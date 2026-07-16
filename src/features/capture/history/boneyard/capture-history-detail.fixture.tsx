"use client";

import {
  CoreCircleInfo,
  CoreClock,
  CoreImage,
} from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { CaptureSummaryTab } from "@/features/capture/history/components/capture-history-sheet/capture-summary-tab";
import { captureHistoryDetailFixture } from "./capture-history-fixtures";

/**
 * The production tab buttons fill one third of the row. This measurement-only
 * version exposes their icon and label so each bone follows the visible content.
 */
const CaptureHistoryDetailFixture = () => {
  const t = useTranslations("capture.history");
  const tabs = [
    { icon: CoreCircleInfo, label: t("tabs.summary") },
    { icon: CoreImage, label: t("tabs.image") },
    { icon: CoreClock, label: t("tabs.audit") },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-11 w-full shrink-0 items-center justify-start gap-4 border-b border-border px-6">
        {tabs.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex flex-1 items-center justify-center gap-1 text-xs font-medium text-muted-foreground"
          >
            <Icon aria-hidden="true" className="size-3.5" />
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="min-h-0 overflow-y-auto px-6 py-6">
        <CaptureSummaryTab capture={captureHistoryDetailFixture} />
      </div>
    </div>
  );
};

export { CaptureHistoryDetailFixture };
