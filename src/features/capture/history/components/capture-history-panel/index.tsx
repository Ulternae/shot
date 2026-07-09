/* eslint-disable @next/next/no-img-element */

import { CoreCamera, CoreCheck, CoreClock } from "@zcorvus/core-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type {
  CaptureHistoryDetail,
  CaptureHistoryItem,
} from "@/features/capture/history/queries/get-capture-history";

interface CaptureHistoryLabels {
  noTags: string;
  status: Record<string, string>;
  untitled: string;
}

interface CaptureHistoryPanelProps {
  data: {
    captures: CaptureHistoryItem[];
    selectedCapture: CaptureHistoryDetail | null;
  };
}

const formatDate = (value: Date | string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

const shortHash = (value: null | string | undefined) =>
  value ? `${value.slice(0, 12)}...${value.slice(-8)}` : "-";

const formatCoordinate = (value: number) => value.toFixed(6);

const CaptureHistoryPanel = async ({ data }: CaptureHistoryPanelProps) => {
  const [t, locale] = await Promise.all([
    getTranslations("capture.history"),
    getLocale(),
  ]);
  const labels: CaptureHistoryLabels = {
    noTags: t("no_tags"),
    status: {
      draft: t("status.draft"),
      failed: t("status.failed"),
      pending_upload: t("status.pending_upload"),
      processing: t("status.processing"),
      synced: t("status.synced"),
      uploaded: t("status.uploaded"),
      uploading: t("status.uploading"),
    },
    untitled: t("untitled"),
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-2">
          <div className="flex items-center gap-2">
            <CoreCamera className="size-3.5 text-primary" aria-hidden="true" />
            <h1 className="border-l border-border pl-2 text-xs font-semibold">
              {t("title")}
            </h1>
          </div>
          <p className="text-xs/relaxed text-muted-foreground">
            {t("description")}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/capture">{t("take_photo")}</Link>
        </Button>
      </header>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>{t("list_title")}</CardTitle>
            <CardDescription>
              {t("list_description", { count: data.captures.length })}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {data.captures.length === 0 ? (
              <div className="rounded-md border border-dashed border-border px-3 py-6 text-xs/relaxed text-muted-foreground">
                {t("empty")}
              </div>
            ) : (
              data.captures.map((capture) => (
                <CaptureHistoryListItem
                  key={capture.publicId}
                  capture={capture}
                  labels={labels}
                  locale={locale}
                />
              ))
            )}
          </CardContent>
        </Card>

        <CaptureDetail capture={data.selectedCapture} locale={locale} />
      </section>
    </main>
  );
};

const CaptureHistoryListItem = ({
  capture,
  labels,
  locale,
}: {
  capture: CaptureHistoryItem;
  labels: CaptureHistoryLabels;
  locale: string;
}) => {
  const tags = capture.tagAssignments.map((assignment) => assignment.tag);

  return (
    <Link
      href={`/capture/history?capture=${capture.publicId}`}
      className="grid gap-3 rounded-md border border-border bg-background px-3 py-3 outline-none transition-colors hover:bg-muted/20 focus-visible:ring-2 focus-visible:ring-ring/30 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <CoreCheck className="size-3 text-success" aria-hidden="true" />
          <p className="truncate text-xs font-semibold">
            {capture.description || labels.untitled}
          </p>
        </div>
        <p className="mt-1 truncate text-[0.625rem] text-muted-foreground">
          {capture.user.name} - {formatDate(capture.capturedAt, locale)}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.length > 0 ? (
            tags.map((tag) => (
              <Badge key={tag.slug} variant="outline">
                {tag.name}
              </Badge>
            ))
          ) : (
            <Badge variant="outline">{labels.noTags}</Badge>
          )}
        </div>
      </div>
      <Badge variant="secondary">{labels.status[capture.syncStatus]}</Badge>
    </Link>
  );
};

const CaptureDetail = async ({
  capture,
  locale,
}: {
  capture: CaptureHistoryDetail | null;
  locale: string;
}) => {
  const t = await getTranslations("capture.history");

  if (!capture) {
    return (
      <Card className="min-h-96">
        <CardHeader>
          <CardTitle>{t("detail_empty_title")}</CardTitle>
          <CardDescription>{t("detail_empty_description")}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const tags = capture.tagAssignments.map((assignment) => assignment.tag);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{capture.description || t("untitled")}</CardTitle>
        <CardDescription>
          {capture.user.name} - {formatDate(capture.capturedAt, locale)}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {capture.imageUrl ? (
          <img
            src={capture.imageUrl}
            alt={t("preview_alt")}
            className="aspect-video w-full rounded-md border border-border object-cover"
          />
        ) : (
          <div className="grid aspect-video place-items-center rounded-md border border-dashed border-border text-xs/relaxed text-muted-foreground">
            {t("preview_unavailable")}
          </div>
        )}

        <section className="grid gap-4 md:grid-cols-2">
          <DetailItem label={t("public_id")} value={capture.publicId} />
          <DetailItem label={t("mime_type")} value={capture.mimeType ?? "-"} />
          <DetailItem
            label={t("captured_at")}
            value={formatDate(capture.capturedAt, locale)}
          />
          <DetailItem
            label={t("synced_at")}
            value={capture.syncedAt ? formatDate(capture.syncedAt, locale) : "-"}
          />
          <DetailItem
            label={t("location")}
            value={`${formatCoordinate(capture.latitude)}, ${formatCoordinate(
              capture.longitude,
            )}`}
          />
          <DetailItem
            label={t("accuracy")}
            value={
              capture.gpsAccuracyM != null
                ? t("accuracy_value", { value: Math.round(capture.gpsAccuracyM) })
                : "-"
            }
          />
          <DetailItem
            label={t("client_hash")}
            value={shortHash(capture.clientSha256Original)}
          />
          <DetailItem
            label={t("server_hash")}
            value={shortHash(capture.serverSha256Original)}
          />
          <DetailItem
            label={t("server_proof_hash")}
            value={shortHash(capture.serverProofHash)}
          />
          <DetailItem
            label={t("sealed_at")}
            value={capture.sealedAt ? formatDate(capture.sealedAt, locale) : "-"}
          />
        </section>

        <section className="flex flex-wrap gap-2">
          {tags.length > 0 ? (
            tags.map((tag) => (
              <Badge key={tag.slug} variant="outline">
                {tag.name}
              </Badge>
            ))
          ) : (
            <Badge variant="outline">{t("no_tags")}</Badge>
          )}
        </section>

        <section className="grid gap-3">
          <div className="flex items-center gap-2">
            <CoreClock className="size-3 text-primary" aria-hidden="true" />
            <h2 className="border-l border-border pl-2 text-xs font-semibold">
              {t("timeline")}
            </h2>
          </div>
          <div className="grid gap-2">
            {capture.events.map((event) => (
              <article
                key={event.id}
                className="grid gap-2 rounded-md border border-border bg-background px-3 py-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="secondary">
                    {t(`events.${event.eventType}`)}
                  </Badge>
                  <p className="text-[0.625rem] text-muted-foreground">
                    {formatDate(event.createdAt, locale)}
                  </p>
                </div>
                <div className="grid gap-1 text-[0.625rem] text-muted-foreground sm:grid-cols-2">
                  <span>{t("event_hash")}: {shortHash(event.eventHash)}</span>
                  <span>{t("prev_event_hash")}: {shortHash(event.prevEventHash)}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </CardContent>
    </Card>
  );
};

const DetailItem = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0">
    <p className="text-[0.625rem] font-medium uppercase text-muted-foreground">
      {label}
    </p>
    <p className="truncate text-xs/relaxed font-medium text-foreground">
      {value}
    </p>
  </div>
);

export { CaptureHistoryPanel };
