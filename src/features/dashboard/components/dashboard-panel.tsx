import {
  CoreAngleRight,
  CoreCalendarCheck,
  CoreCamera,
  CoreClock,
  CoreLocationDot,
  CoreMap,
  CoreUsers,
} from "@zcorvus/core-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DashboardData } from "@/features/dashboard/types/dashboard.types";
import { Link } from "@/i18n/navigation";

interface DashboardPanelProps {
  data: DashboardData;
}

const formatNumber = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value);

const DashboardPanel = async ({ data }: DashboardPanelProps) => {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("dashboard")]);
  const formatDate = (value: Date) =>
    new Intl.DateTimeFormat(locale, {
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      month: "short",
    }).format(value);

  return (
    <main className="w-full max-w-6xl self-start py-4 pb-16 md:py-6 md:pb-16">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Badge variant="outline" className="mb-2 max-w-full">
            <span className="truncate">{data.organizationName}</span>
          </Badge>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("title")}</h1>
          <p className="mt-1 max-w-2xl text-xs/relaxed text-muted-foreground">{t("description")}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="lg">
            <Link href="/map">
              <CoreMap data-icon="inline-start" aria-hidden="true" />
              {t("actions.open_map")}
            </Link>
          </Button>
          <Button asChild size="lg">
            <Link href="/capture">
              <CoreCamera data-icon="inline-start" aria-hidden="true" />
              {t("actions.take_photo")}
            </Link>
          </Button>
        </div>
      </header>

      <section
        className="mt-5 overflow-hidden rounded-lg bg-card ring-1 ring-foreground/10"
        aria-labelledby="activity-title"
      >
        <div className="grid md:grid-cols-[1.35fr_1fr]">
          <div className="flex min-h-44 flex-col justify-between bg-primary p-5 text-primary-foreground md:p-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-primary-foreground/75">
                <CoreClock className="size-3.5" aria-hidden="true" />
                <span id="activity-title">{t("activity.title")}</span>
              </div>
              <p className="mt-5 text-4xl font-semibold tracking-tight tabular-nums">
                {formatNumber(data.metrics.captures, locale)}
              </p>
              <p className="mt-1 text-xs text-primary-foreground/75">{t("activity.captures")}</p>
            </div>
            <p className="mt-5 max-w-md text-xs/relaxed text-primary-foreground/75">
              {data.metrics.captures > 0
                ? t("activity.summary", {
                    captures: data.metrics.captures,
                    users: data.metrics.activeUsers,
                  })
                : t("activity.empty")}
            </p>
          </div>

          <div className="grid grid-cols-2 divide-x divide-foreground/10 md:grid-cols-1 md:divide-x-0 md:divide-y">
            <div className="flex min-h-22 items-center justify-between gap-4 p-4 md:px-5">
              <div>
                <p className="text-[0.625rem] font-medium text-muted-foreground">{t("metrics.active_users")}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums">
                  {formatNumber(data.metrics.activeUsers, locale)}
                </p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                <CoreUsers className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="flex min-h-22 items-center justify-between gap-4 p-4 md:px-5">
              <div>
                <p className="text-[0.625rem] font-medium text-muted-foreground">{t("metrics.with_events")}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums">
                  {formatNumber(data.metrics.capturesWithEvents, locale)}
                </p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                <CoreCalendarCheck className="size-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.75fr]">
        <section className="rounded-lg bg-card ring-1 ring-foreground/10">
          <div className="flex items-center justify-between gap-3 border-b border-foreground/10 px-4 py-3.5">
            <div>
              <h2 className="text-sm font-medium text-foreground">{t("recent.title")}</h2>
              <p className="mt-0.5 text-[0.625rem] text-muted-foreground">{t("recent.description")}</p>
            </div>
            <Button asChild variant="link" size="sm" className="px-0">
              <Link href="/capture/history">
                {t("actions.view_history")}
                <CoreAngleRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {data.recentCaptures.length > 0 ? (
            <ol className="divide-y divide-foreground/10 px-4">
              {data.recentCaptures.map((capture) => (
                <li key={capture.publicId} className="flex min-w-0 items-center gap-3 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                    <CoreLocationDot className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-foreground">
                      {capture.description || t("recent.untitled")}
                    </p>
                    <p className="mt-0.5 truncate text-[0.625rem] text-muted-foreground">
                      {capture.user.name} · {formatDate(capture.capturedAt)}
                    </p>
                  </div>
                  <Badge variant={capture.eventCount > 0 ? "secondary" : "outline"}>
                    {t("recent.events", { count: capture.eventCount })}
                  </Badge>
                </li>
              ))}
            </ol>
          ) : (
            <div className="flex min-h-52 flex-col items-center justify-center px-6 py-10 text-center">
              <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
                <CoreCamera className="size-4" aria-hidden="true" />
              </span>
              <p className="mt-3 text-xs font-medium text-foreground">{t("recent.empty_title")}</p>
              <p className="mt-1 max-w-xs text-[0.625rem]/relaxed text-muted-foreground">
                {t("recent.empty_description")}
              </p>
              <Button asChild size="sm" className="mt-3">
                <Link href="/capture">{t("actions.first_capture")}</Link>
              </Button>
            </div>
          )}
        </section>

        <aside className="flex flex-col rounded-lg bg-card ring-1 ring-foreground/10">
          <div className="border-b border-foreground/10 px-4 py-3.5">
            <h2 className="text-sm font-medium text-foreground">{t("shortcuts.title")}</h2>
            <p className="mt-0.5 text-[0.625rem] text-muted-foreground">{t("shortcuts.description")}</p>
          </div>

          <nav className="flex-1 p-2" aria-label={t("shortcuts.title")}>
            <Link
              href="/capture"
              className="group flex items-center gap-3 rounded-md p-2.5 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              <CoreCamera className="size-4 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-foreground">{t("actions.take_photo")}</span>
                <span className="block truncate text-[0.625rem] text-muted-foreground">
                  {t("shortcuts.capture_description")}
                </span>
              </span>
              <CoreAngleRight
                className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/map"
              className="group flex items-center gap-3 rounded-md p-2.5 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              <CoreMap className="size-4 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-foreground">{t("actions.open_map")}</span>
                <span className="block truncate text-[0.625rem] text-muted-foreground">
                  {t("shortcuts.map_description")}
                </span>
              </span>
              <CoreAngleRight
                className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/capture/history"
              className="group flex items-center gap-3 rounded-md p-2.5 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              <CoreClock className="size-4 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-foreground">{t("actions.view_history")}</span>
                <span className="block truncate text-[0.625rem] text-muted-foreground">
                  {t("shortcuts.history_description")}
                </span>
              </span>
              <CoreAngleRight
                className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </nav>

          <div className="m-2 mt-0 flex items-center justify-between gap-3 rounded-md bg-muted/50 px-3 py-2.5">
            <div>
              <p className="text-[0.625rem] text-muted-foreground">{t("metrics.total_captures")}</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
                {formatNumber(data.metrics.totalCaptures, locale)}
              </p>
            </div>
            <CoreCamera className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
        </aside>
      </div>
    </main>
  );
};

export { DashboardPanel };
