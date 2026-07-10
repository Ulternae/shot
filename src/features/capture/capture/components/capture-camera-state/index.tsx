"use client";

import { CoreCamera, CoreCheck, CoreCloudArrowUp, CoreTag, CoreWifi } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import type { ElementType } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useCaptureQueueContext, useCaptureStore } from "../../store/capture.provider";

type CaptureStepStatus = "complete" | "current" | "error" | "upcoming";
type StepIcon = ElementType;

interface CaptureStep {
  description: string;
  icon: StepIcon;
  status: CaptureStepStatus;
  title: string;
}

const markerClassNames: Record<CaptureStepStatus, string> = {
  complete: "border-primary bg-primary text-primary-foreground",
  current: "border-primary bg-primary/10 text-primary ring-2 ring-primary/15",
  error: "border-destructive bg-destructive/10 text-destructive",
  upcoming: "border-border bg-background text-muted-foreground",
};

const textClassNames: Record<CaptureStepStatus, string> = {
  complete: "text-foreground",
  current: "text-primary",
  error: "text-destructive",
  upcoming: "text-muted-foreground",
};

const CaptureCameraState = () => {
  const t = useTranslations("capture.progress");
  const cameraStatus = useCaptureStore((state) => state.cameraStatus);
  const locationStatus = useCaptureStore((state) => state.locationStatus);
  const preparedCapture = useCaptureStore((state) => state.preparedCapture);
  const { isOnline, records } = useCaptureQueueContext();

  const permissionsReady = cameraStatus === "ready" && locationStatus === "ready";
  const hasCapture = preparedCapture !== null;
  const currentRecord = preparedCapture
    ? records.find((record) => record.localCaptureId === preparedCapture.localCaptureId)
    : undefined;
  const isSynced = currentRecord?.status === "synced";
  const uploadFailed = currentRecord?.status === "failed";

  const preparationDescription = (() => {
    if (permissionsReady) {
      return isOnline ? t("steps.prepare.ready") : t("steps.prepare.offline");
    }

    if (cameraStatus === "blocked" || locationStatus === "blocked") {
      return t("steps.prepare.blocked");
    }

    if (cameraStatus === "requesting" || locationStatus === "requesting") {
      return t("steps.prepare.requesting");
    }

    return t("steps.prepare.waiting");
  })();

  const uploadDescription = (() => {
    switch (currentRecord?.status) {
      case "failed":
        return t("steps.upload.failed");
      case "pending_upload":
        return isOnline ? t("steps.upload.pending") : t("steps.upload.offline");
      case "uploading":
        return t("steps.upload.uploading");
      case "uploaded":
        return t("steps.upload.verifying");
      case "synced":
        return t("steps.upload.complete");
      default:
        return t("steps.upload.waiting");
    }
  })();

  const steps: CaptureStep[] = [
    {
      description: preparationDescription,
      icon: CoreWifi,
      status:
        permissionsReady || hasCapture
          ? "complete"
          : cameraStatus === "blocked" || locationStatus === "blocked"
            ? "error"
            : "current",
      title: t("steps.prepare.title"),
    },
    {
      description: hasCapture ? t("steps.photo.complete") : t("steps.photo.waiting"),
      icon: CoreCamera,
      status: hasCapture ? "complete" : permissionsReady ? "current" : "upcoming",
      title: t("steps.photo.title"),
    },
    {
      description: hasCapture ? t("steps.details.complete") : t("steps.details.waiting"),
      icon: CoreTag,
      status: hasCapture ? "complete" : "upcoming",
      title: t("steps.details.title"),
    },
    {
      description: uploadDescription,
      icon: CoreCloudArrowUp,
      status: isSynced ? "complete" : uploadFailed ? "error" : hasCapture ? "current" : "upcoming",
      title: t("steps.upload.title"),
    },
    {
      description: isSynced ? t("steps.sync.complete") : t("steps.sync.waiting"),
      icon: CoreCheck,
      status: isSynced ? "complete" : "upcoming",
      title: t("steps.sync.title"),
    },
  ];

  return (
    <section
      className="@container/capture-state rounded-lg border border-border bg-card px-4 py-4"
      aria-label={t("title")}
    >
      <ol className="grid gap-2 @4xl/capture-state:grid-cols-5 @4xl/capture-state:gap-0">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isLastStep = index === steps.length - 1;

          return (
            <li
              key={step.title}
              className="relative flex min-w-0 items-center gap-1.5 @4xl/capture-state:pr-3"
              aria-current={step.status === "current" ? "step" : undefined}
            >
              {!isLastStep && (
                <span
                  className={cn(
                    "absolute left-[0.875rem] top-7 h-[calc(100%+0.5rem)] w-px -translate-x-1/2 bg-border @4xl/capture-state:left-7 @4xl/capture-state:top-[0.875rem] @4xl/capture-state:h-px @4xl/capture-state:w-[calc(100%-1.75rem)] @4xl/capture-state:translate-x-0",
                    step.status === "complete" && "bg-primary",
                  )}
                  aria-hidden="true"
                />
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    className={cn(
                      "relative z-30 flex size-7 shrink-0 items-center justify-center rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                      markerClassNames[step.status],
                    )}
                    aria-label={`${index + 1}. ${step.title}. ${step.description}`}
                  >
                    <Icon className="size-3" aria-hidden="true" />
                    <span className="sr-only">{t(`status.${step.status}`)}</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent className="flex-col items-start gap-0.5">
                  <p className="font-semibold">
                    {index + 1}. {step.title}
                  </p>
                  <p className="max-w-56 text-background/75">{step.description}</p>
                  <p className="text-[0.625rem] text-background/60">{t(`status.${step.status}`)}</p>
                </TooltipContent>
              </Tooltip>

              <p
                className={cn(
                  "relative z-20 min-w-0 bg-card pr-1 text-xs font-semibold",
                  textClassNames[step.status],
                  step.status === "complete" &&
                    "@4xl/capture-state:hidden",
                )}
              >
                {index + 1}. {step.title}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export { CaptureCameraState };
