"use client";

import { CoreImage, CoreSliders } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCaptureStore } from "../../store/capture.provider";
import { CaptureDetailsForm } from "./capture-details-form";
import { CapturePreviewTab } from "./capture-preview-tab";

const CaptureDetailsPanel = () => {
  const t = useTranslations("capture.details.tabs");
  const capture = useCaptureStore((state) => state.preparedCapture);
  const isReviewingCapture = useCaptureStore((state) => state.isReviewingCapture);

  return (
    <section className="flex min-w-0 flex-col rounded-b-lg border border-border bg-input/30 p-4 shadow-[0_-12px_10px_-6px_var(--background)] @4xl/capture-workspace:rounded-r-lg @4xl/capture-workspace:rounded-bl-none @4xl/capture-workspace:shadow-[-12px_0_10px_-6px_var(--background)]">
      <Tabs
        key={`${capture?.localCaptureId ?? "capture-details"}:${isReviewingCapture ? "review" : "capture"}`}
        defaultValue={capture && isReviewingCapture ? "preview" : "details"}
        className="h-full min-h-0 w-full flex-col gap-4"
      >
        <TabsList variant="line" className="w-full justify-start border-b border-border">
          <TabsTrigger
            value="details"
            className="flex-none px-2 data-[state=active]:text-foreground dark:data-[state=active]:text-foreground"
            disabled={isReviewingCapture}
          >
            <CoreSliders aria-hidden="true" />
            {t("details")}
          </TabsTrigger>
          <TabsTrigger
            value="preview"
            className="flex-none px-2 data-[state=active]:text-foreground dark:data-[state=active]:text-foreground"
            disabled={!capture}
          >
            <CoreImage aria-hidden="true" />
            {t("preview")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="m-0 min-h-0 w-full">
          <CaptureDetailsForm />
        </TabsContent>
        <TabsContent value="preview" className="m-0 min-h-0 w-full">
          <CapturePreviewTab />
        </TabsContent>
      </Tabs>
    </section>
  );
};

export { CaptureDetailsPanel };
