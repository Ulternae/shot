"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { CoreEye } from "@zcorvus/core-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CaptureHistoryItem } from "@/features/capture/history/types/capture-history.types";
import { formatCaptureDate } from "@/features/capture/history/lib/capture-history-formatters";

const useCaptureHistoryColumns = ({ onOpenCapture }: { onOpenCapture: (publicId: string) => void }) => {
  const locale = useLocale();
  const t = useTranslations("capture.history");

  return useMemo<ColumnDef<CaptureHistoryItem>[]>(
    () => [
      {
        accessorKey: "description",
        header: t("columns.description"),
        minSize: 220,
        size: 300,
        cell: ({ row }) => (
          <p className="max-w-80 truncate font-medium text-foreground">{row.original.description || t("untitled")}</p>
        ),
      },
      {
        accessorKey: "publicId",
        header: t("columns.public_id"),
        minSize: 190,
        size: 230,
        cell: ({ row }) => (
          <p
            className="max-w-56 truncate font-mono text-[0.6875rem] text-muted-foreground"
            title={row.original.publicId}
          >
            {row.original.publicId}
          </p>
        ),
      },
      {
        accessorKey: "user.name",
        header: t("columns.user"),
        minSize: 160,
        size: 200,
        cell: ({ row }) => (
          <div className="max-w-48 min-w-0">
            <p className="truncate font-medium text-foreground">{row.original.user.name}</p>
            <p className="truncate text-[0.625rem] text-muted-foreground">{row.original.user.email}</p>
          </div>
        ),
      },
      {
        accessorKey: "capturedAt",
        header: t("columns.captured_at"),
        minSize: 170,
        size: 190,
        cell: ({ row }) => (
          <span className="text-muted-foreground">{formatCaptureDate(row.original.capturedAt, locale)}</span>
        ),
      },
      {
        accessorKey: "formattedLocation",
        header: t("columns.location"),
        minSize: 180,
        size: 220,
        cell: ({ row }) => (
          <p
            className="max-w-52 truncate text-muted-foreground"
            title={row.original.formattedLocation ?? undefined}
          >
            {row.original.formattedLocation ?? t("location_pending")}
          </p>
        ),
      },
      {
        accessorKey: "participantCount",
        header: t("columns.participants"),
        minSize: 110,
        size: 130,
        cell: ({ row }) => (
          <Badge variant="outline">
            {t("participant_count", {
              count: row.original.participantCount,
            })}
          </Badge>
        ),
      },
      {
        accessorKey: "eventCount",
        header: t("columns.events"),
        minSize: 90,
        size: 100,
        cell: ({ row }) => <Badge variant="outline">{t("event_count", { count: row.original.eventCount })}</Badge>,
      },
      {
        id: "actions",
        header: t("columns.actions"),
        minSize: 72,
        size: 72,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("view_detail", {
              publicId: row.original.publicId,
            })}
            onClick={() => onOpenCapture(row.original.publicId)}
          >
            <CoreEye aria-hidden="true" />
          </Button>
        ),
      },
    ],
    [locale, onOpenCapture, t],
  );
};

export { useCaptureHistoryColumns };
