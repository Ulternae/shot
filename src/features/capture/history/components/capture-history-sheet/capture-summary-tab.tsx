"use client";

import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/common/user-avatar";
import type { CaptureHistoryDetail } from "@/features/capture/history/types/capture-history.types";
import {
  formatCaptureCoordinate,
  formatCaptureDate,
  formatCaptureFileSize,
  shortenCaptureHash,
} from "@/features/capture/history/lib/capture-history-formatters";

const CaptureSummaryTab = ({ capture }: { capture: CaptureHistoryDetail }) => {
  const locale = useLocale();
  const t = useTranslations("capture.history");

  return (
    <div className="grid gap-7">
      <section className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <DetailItem label={t("author")} value={capture.user.name} />
        <DetailItem label={t("author_email")} value={capture.user.email} />
        <DetailItem label={t("captured_at")} value={formatCaptureDate(capture.capturedAt, locale)} />
        <DetailItem
          label={t("synced_at")}
          value={capture.syncedAt ? formatCaptureDate(capture.syncedAt, locale) : "-"}
        />
        <DetailItem
          label={t("location")}
          value={
            capture.formattedLocation ??
            `${formatCaptureCoordinate(capture.latitude)}, ${formatCaptureCoordinate(capture.longitude)}`
          }
          title={`${formatCaptureCoordinate(capture.latitude)}, ${formatCaptureCoordinate(capture.longitude)}`}
        />
        <DetailItem
          label={t("accuracy")}
          value={
            capture.gpsAccuracyM != null
              ? t("accuracy_value", {
                  value: Math.round(capture.gpsAccuracyM),
                })
              : "-"
          }
        />
        <DetailItem label={t("device")} value={capture.device?.name ?? "-"} />
        <DetailItem label={t("platform")} value={capture.device?.platform ?? "-"} />
        <DetailItem label={t("mime_type")} value={capture.mimeType ?? "-"} />
        <DetailItem label={t("file_size")} value={formatCaptureFileSize(capture.fileSize)} />
      </section>

      <section className="border-t border-border pt-6">
        <h3 className="text-xs font-semibold text-foreground">{t("participants")}</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {capture.participants.map((participant) => (
            <div key={participant.id} className="flex min-w-0 items-center gap-2 rounded-lg border border-border p-2">
              <UserAvatar image={participant.image} name={participant.name} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground">{participant.name}</p>
                <p className="truncate text-[0.625rem] text-muted-foreground">{participant.email}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
        <DetailItem
          label={t("client_hash")}
          value={shortenCaptureHash(capture.clientSha256Original)}
          title={capture.clientSha256Original ?? undefined}
          monospace
        />
        <DetailItem
          label={t("client_proof_hash")}
          value={shortenCaptureHash(capture.clientProofHash)}
          title={capture.clientProofHash ?? undefined}
          monospace
        />
        <DetailItem
          label={t("server_hash")}
          value={shortenCaptureHash(capture.serverSha256Original)}
          title={capture.serverSha256Original ?? undefined}
          monospace
        />
        <DetailItem
          label={t("server_proof_hash")}
          value={shortenCaptureHash(capture.serverProofHash)}
          title={capture.serverProofHash ?? undefined}
          monospace
        />
        <DetailItem
          label={t("sealed_at")}
          value={capture.sealedAt ? formatCaptureDate(capture.sealedAt, locale) : "-"}
        />
      </section>

      <section className="border-t border-border pt-6">
        <h3 className="text-xs font-semibold text-foreground">{t("events_label")}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {capture.tags.length > 0 ? (
            capture.tags.map((tag) => (
              <Badge key={tag.slug} variant="outline">
                {tag.name}
              </Badge>
            ))
          ) : (
            <Badge variant="outline">{t("no_tags")}</Badge>
          )}
        </div>
      </section>
    </div>
  );
};

const DetailItem = ({
  label,
  monospace = false,
  title,
  value,
}: {
  label: string;
  monospace?: boolean;
  title?: string;
  value: string;
}) => (
  <div className="min-w-0">
    <p className="w-fit max-w-full text-[0.625rem] font-medium text-muted-foreground">{label}</p>
    <p
      className={`mt-1 w-fit max-w-full truncate text-xs/relaxed font-medium text-foreground ${monospace ? "font-mono" : ""}`}
      title={title}
    >
      {value}
    </p>
  </div>
);

export { CaptureSummaryTab };
