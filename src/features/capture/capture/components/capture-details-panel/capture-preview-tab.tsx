"use client";

import { useTranslations } from "next-intl";
import { useCaptureMembers, useCaptureStore } from "../../store/capture.provider";
import { CaptureMetadataRow } from "../capture-metadata-row";

const formatCoordinate = (value: number) => value.toFixed(6);

const CapturePreviewTab = () => {
  const t = useTranslations("capture");
  const members = useCaptureMembers();
  const capture = useCaptureStore((state) => state.preparedCapture);

  if (!capture) {
    return null;
  }

  const participantNames = capture.participantUserIds
    .map((userId) => members.find((member) => member.id === userId)?.name)
    .filter((name): name is string => Boolean(name));

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto [&>*]:shrink-0">
      <div className="flex flex-col">
        <p className="text-xs font-semibold">{t("prepared.title")}</p>
        <p className="text-xs/tight text-muted-foreground">{t("prepared.description")}</p>
      </div>

      <div className="flex min-w-0 flex-wrap gap-3 [&>*]:min-w-48 [&>*]:flex-[1_0_calc((100%_-_1.5rem)/3)]">
        <CaptureMetadataRow label={t("prepared.local_capture_id")} value={capture.localCaptureId} />
        <CaptureMetadataRow label={t("prepared.captured_at")} value={capture.capturedAt} />
        <CaptureMetadataRow label={t("prepared.sha256_original")} value={capture.sha256Original} />
        <CaptureMetadataRow label={t("prepared.client_proof_hash")} value={capture.clientProofHash} />
        <CaptureMetadataRow
          label={t("prepared.size")}
          value={t("prepared.size_value", {
            value: Math.round(capture.size / 1024),
          })}
        />
        <CaptureMetadataRow
          label={t("prepared.location")}
          value={`${formatCoordinate(capture.latitude)}, ${formatCoordinate(capture.longitude)}`}
        />
        <CaptureMetadataRow
          label={t("prepared.accuracy")}
          value={
            capture.gpsAccuracyM != null
              ? t("metadata.accuracy_value", {
                  value: Math.round(capture.gpsAccuracyM),
                })
              : t("metadata.pending")
          }
        />
        <CaptureMetadataRow
          label={t("prepared.description_label")}
          value={capture.description || t("prepared.empty_value")}
        />
        <CaptureMetadataRow
          label={t("prepared.events_label")}
          value={capture.events.length > 0 ? capture.events.join(", ") : t("prepared.empty_value")}
        />
        <CaptureMetadataRow
          label={t("prepared.participants_label")}
          value={participantNames.length > 0 ? participantNames.join(", ") : t("prepared.empty_value")}
        />
      </div>
    </div>
  );
};

export { CapturePreviewTab };
