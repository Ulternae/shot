"use client";

import { useTranslations } from "next-intl";

interface CaptureQueueSummary {
  failed: number;
  pending: number;
  synced: number;
  uploaded: number;
  uploading: number;
}

interface CaptureQueueSummaryProps {
  summary: CaptureQueueSummary;
}

const CaptureQueueSummary = ({ summary }: CaptureQueueSummaryProps) => {
  const t = useTranslations("capture.queue");

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      <QueueCounter label={t("pending")} value={summary.pending} />
      <QueueCounter label={t("uploading")} value={summary.uploading} />
      <QueueCounter label={t("uploaded")} value={summary.uploaded} />
      <QueueCounter label={t("failed")} value={summary.failed} />
      <QueueCounter label={t("synced")} value={summary.synced} />
    </div>
  );
};

const QueueCounter = ({ label, value }: { label: string; value: number }) => (
  <div className="rounded-md border border-border bg-muted/20 px-3 py-2">
    <p className="text-[0.625rem] uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="text-sm font-semibold">{value}</p>
  </div>
);

export { CaptureQueueSummary };
export type { CaptureQueueSummaryProps };
