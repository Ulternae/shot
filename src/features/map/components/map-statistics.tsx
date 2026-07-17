"use client";

import {
  CoreAngleDown,
  CoreAngleUp,
  CoreCalendarCheck,
  CoreCamera,
  CoreLocationDot,
  CoreUsers,
} from "@zcorvus/core-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import type { MapData, MapRecentCapture } from "@/features/map/types/map.types";
import { cn } from "@/lib/utils";

interface MapStatisticsProps {
  data: MapData | null;
  loading: boolean;
  onSelectCapture: (capture: MapRecentCapture) => void;
}

const Metric = ({ icon: Icon, label, value }: { icon: typeof CoreCamera; label: string; value: number }) => (
  <div className="flex min-w-22 flex-1 flex-col justify-between rounded-lg bg-muted/45 px-3 py-2.5 sm:min-w-26">
    <p className="truncate text-[0.625rem] font-medium text-muted-foreground">{label}</p>
    <div className="mt-1 flex items-end justify-between gap-3">
      <p className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
        {new Intl.NumberFormat().format(value)}
      </p>
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
    </div>
  </div>
);

const RecentCapture = ({ capture, onSelect }: { capture: MapRecentCapture; onSelect: () => void }) => {
  const locale = useLocale();
  const t = useTranslations("map");
  const formattedDate = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
  }).format(new Date(capture.capturedAt));

  return (
    <button
      type="button"
      className="group flex min-w-[13rem] max-w-[15rem] items-center gap-2 rounded-md p-1.5 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
      onClick={onSelect}
      aria-label={t("accessibility.recent_capture", {
        publicId: capture.publicId,
      })}
    >
      <span
        className={cn(
          "grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-muted bg-cover bg-center text-muted-foreground",
        )}
        style={capture.imageUrl ? { backgroundImage: `url(${JSON.stringify(capture.imageUrl)})` } : undefined}
        aria-hidden="true"
      >
        {capture.imageUrl ? null : <CoreCamera className="size-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.6875rem] font-semibold text-foreground">{formattedDate}</span>
        <span className="mt-0.5 block truncate text-[0.625rem] text-muted-foreground">{capture.user.name}</span>
        <span className="block truncate text-[0.625rem] text-muted-foreground">
          {capture.description || t("popup.untitled")}
        </span>
      </span>
    </button>
  );
};

const MapStatistics = ({ data, loading, onSelectCapture }: MapStatisticsProps) => {
  const t = useTranslations("map.statistics");
  const [expanded, setExpanded] = useState(true);
  const metrics = data?.metrics ?? {
    activeUsers: 0,
    captures: 0,
    capturesWithEvents: 0,
  };

  if (!expanded) {
    return (
      <div className="pointer-events-auto absolute bottom-3 left-3 z-20 flex items-center gap-1 rounded-lg bg-popover p-1 text-popover-foreground ring-1 ring-foreground/10 shadow-sm">
        <span className="px-2 text-xs font-semibold tabular-nums">
          {metrics.captures} {t("captures").toLocaleLowerCase()}
        </span>
        <Button type="button" variant="ghost" size="icon-lg" onClick={() => setExpanded(true)} aria-label={t("expand")}>
          <CoreAngleUp aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <section
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 rounded-lg text-popover-foreground"
      aria-label={t("filtered_period")}
      aria-busy={loading}
    >
      <div className="flex min-w-0 flex-1 flex-col items-stretch gap-2 lg:flex-row lg:items-end">
          <div className="order-2 flex h-24 w-full gap-2 overflow-x-auto rounded-lg bg-popover p-2 lg:order-1 lg:w-auto">
            {loading && !data ? (
              Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-[4.25rem] w-fit flex-1" />)
            ) : (
              <>
                <Metric icon={CoreCamera} label={t("captures")} value={metrics.captures} />
                <Metric icon={CoreUsers} label={t("active_users")} value={metrics.activeUsers} />
                <Metric icon={CoreCalendarCheck} label={t("with_events")} value={metrics.capturesWithEvents} />
              </>
            )}
          </div>

          <div className="order-1 min-w-0 w-full flex-[1.35] gap-0 px-0 lg:order-2 lg:px-2">
            <div className="flex h-full items-end justify-between gap-3">
              <div className="h-full rounded-t-lg bg-popover/50 px-2 py-1 backdrop-blur-sm">
                <h2 className="h-full text-xs">{t("recent")}</h2>
              </div>
              <div className="flex items-center rounded-t-lg bg-popover/50 backdrop-blur-sm">
                <Button asChild variant="link" size="sm" className="h-full rounded-t-lg px-2 py-1">
                  <Link href="/capture/history">{t("go_to_history")}</Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setExpanded(false)}
                  aria-label={t("collapse")}
                >
                  <CoreAngleDown aria-hidden="true" />
                </Button>
              </div>
            </div>
            <div className="flex h-24 gap-1 overflow-x-auto rounded-b-lg bg-popover px-2 pt-2">
              {loading && !data ? (
                Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-14 min-w-[13rem]" />)
              ) : data?.recentCaptures.length ? (
                data.recentCaptures.map((capture) => (
                  <RecentCapture key={capture.publicId} capture={capture} onSelect={() => onSelectCapture(capture)} />
                ))
              ) : (
                <div className="flex h-14 items-center gap-2 px-2 text-xs text-muted-foreground">
                  <CoreLocationDot aria-hidden="true" />
                  {t("captures")}: 0
                </div>
              )}
            </div>
          </div>
      </div>
    </section>
  );
};

export { MapStatistics };
