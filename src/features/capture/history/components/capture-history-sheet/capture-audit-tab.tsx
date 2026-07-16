"use client";

import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { CaptureHistoryEvent } from "@/features/capture/history/types/capture-history.types";
import {
  formatCaptureDate,
  shortenCaptureHash,
} from "@/features/capture/history/lib/capture-history-formatters";

const CaptureAuditTab = ({ events }: { events: CaptureHistoryEvent[] }) => {
  const locale = useLocale();
  const t = useTranslations("capture.history");

  if (events.length === 0) {
    return (
      <div className="grid min-h-56 place-items-center rounded-lg border border-dashed border-border px-6 text-center text-xs/relaxed text-muted-foreground">
        {t("audit_empty")}
      </div>
    );
  }

  return (
    <ol className="divide-y divide-border">
      {events.map((event) => (
        <li key={event.id} className="grid gap-3 py-4 first:pt-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Badge variant="secondary">
                {t(`events.${event.eventType}`)}
              </Badge>
              <p className="mt-2 truncate text-[0.6875rem] text-muted-foreground">
                {event.actorUser
                  ? `${event.actorUser.name} · ${event.actorUser.email}`
                  : t("audit_system_actor")}
              </p>
            </div>
            <time className="text-[0.625rem] text-muted-foreground">
              {formatCaptureDate(event.createdAt, locale)}
            </time>
          </div>

          <div className="grid gap-2 text-[0.625rem] sm:grid-cols-2">
            <AuditHash
              label={t("event_hash")}
              value={event.eventHash}
            />
            <AuditHash
              label={t("prev_event_hash")}
              value={event.prevEventHash}
            />
          </div>
        </li>
      ))}
    </ol>
  );
};

const AuditHash = ({
  label,
  value,
}: {
  label: string;
  value: null | string;
}) => (
  <div className="min-w-0">
    <span className="text-muted-foreground">{label}</span>
    <p className="mt-0.5 truncate font-mono text-foreground" title={value ?? undefined}>
      {shortenCaptureHash(value)}
    </p>
  </div>
);

export { CaptureAuditTab };
