"use client";

import { CoreCircleInfo, CoreClock, CoreImage } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import type { CaptureHistoryDetail } from "@/features/capture/history/types/capture-history.types";
import { CaptureAuditTab } from "./capture-audit-tab";
import {
  CaptureImageTab,
  type CaptureImageState,
} from "./capture-image-tab";
import { CaptureSummaryTab } from "./capture-summary-tab";

interface CaptureHistoryDetailContentProps {
  capture: CaptureHistoryDetail;
  imageState: CaptureImageState;
  onRetryImage: () => void;
  publicId: string;
}

const CaptureHistoryDetailContent = ({
  capture,
  imageState,
  onRetryImage,
  publicId,
}: CaptureHistoryDetailContentProps) => {
  const t = useTranslations("capture.history");

  return (
    <Tabs
      key={publicId}
      defaultValue="summary"
      className="min-h-0 flex-1 flex-col gap-0"
    >
      <TabsList
        variant="line"
        className="h-11 w-full shrink-0 justify-start gap-4 border-b border-border px-6"
      >
        <TabsTrigger value="summary">
          <CoreCircleInfo aria-hidden="true" />
          {t("tabs.summary")}
        </TabsTrigger>
        <TabsTrigger value="image">
          <CoreImage aria-hidden="true" />
          {t("tabs.image")}
        </TabsTrigger>
        <TabsTrigger value="audit">
          <CoreClock aria-hidden="true" />
          {t("tabs.audit")}
        </TabsTrigger>
      </TabsList>

      <TabsContent
        value="summary"
        className="m-0 min-h-0 overflow-y-auto px-6 py-6"
      >
        <CaptureSummaryTab capture={capture} />
      </TabsContent>
      <TabsContent
        value="image"
        className="m-0 min-h-0 overflow-y-auto px-6 py-6"
      >
        <CaptureImageTab imageState={imageState} onRetry={onRetryImage} />
      </TabsContent>
      <TabsContent
        value="audit"
        className="m-0 min-h-0 overflow-y-auto px-6 py-6"
      >
        <CaptureAuditTab events={capture.events} />
      </TabsContent>
    </Tabs>
  );
};

export { CaptureHistoryDetailContent };
