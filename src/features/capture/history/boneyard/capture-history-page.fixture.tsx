"use client";

import {
  CoreAngleLeft,
  CoreAngleRight,
  CoreEye,
} from "@zcorvus/core-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CaptureHistoryHeader } from "@/features/capture/history/components/capture-history-header";
import { formatCaptureDate } from "@/features/capture/history/lib/capture-history-formatters";
import { captureHistoryPageFixture } from "./capture-history-fixtures";

const tableGridClassName =
  "grid grid-cols-[300px_230px_200px_190px_100px_72px]";

/**
 * Measurement-only representation. Boneyard treats a semantic <tr> as one
 * atomic bone, so this grid mirrors the real table without changing runtime UI.
 */
const CaptureHistoryPageFixture = () => {
  const locale = useLocale();
  const t = useTranslations("capture.history");
  const tTable = useTranslations("common.table");

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-full flex-col gap-8 px-4 py-10 xl:max-w-6xl">
      <CaptureHistoryHeader />

      <section className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div className="min-w-0">
            <h2 className="w-fit max-w-full text-sm font-semibold text-foreground">
              {t("list_title")}
            </h2>
            <p className="mt-1 w-fit max-w-full text-xs/relaxed text-muted-foreground">
              {t("list_description", {
                count: captureHistoryPageFixture.pagination.totalItems,
              })}
            </p>
          </div>

          <div className="w-full sm:max-w-80">
            <Input
              readOnly
              type="search"
              value=""
              placeholder={t("search_placeholder")}
              aria-label={t("search_label")}
            />
          </div>
        </div>

        <div className="w-full min-w-0 max-w-full overflow-hidden pt-3">
          <div className="xl:hidden">
            <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_36px] border-b text-xs">
              {[
                t("columns.description"),
                t("columns.public_id"),
                t("columns.actions"),
              ].map((label) => (
                <div
                  key={label}
                  className="flex h-10 min-w-0 items-center px-1.5 font-medium text-muted-foreground uppercase"
                >
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>

            {captureHistoryPageFixture.captures.map((capture) => (
              <div
                key={capture.publicId}
                className="grid min-h-10 grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_36px] border-b text-xs"
              >
                <div className="flex min-w-0 items-center px-1.5 py-1.5">
                  <p className="w-fit max-w-full truncate font-medium text-foreground">
                    {capture.description || t("untitled")}
                  </p>
                </div>
                <div className="flex min-w-0 items-center px-1.5 py-1.5">
                  <p className="w-fit max-w-full truncate font-mono text-[0.6875rem] text-muted-foreground">
                    {capture.publicId}
                  </p>
                </div>
                <div className="flex min-w-0 items-center justify-center px-1.5 py-1.5">
                  <CoreEye aria-hidden="true" className="size-3" />
                </div>
              </div>
            ))}
          </div>

          <div className="relative hidden w-full min-w-0 max-w-full overflow-x-auto xl:block">
            <div className="min-w-[1092px] text-xs">
              <div className={`${tableGridClassName} border-b`}>
                {[
                  t("columns.description"),
                  t("columns.public_id"),
                  t("columns.user"),
                  t("columns.captured_at"),
                  t("columns.events"),
                  t("columns.actions"),
                ].map((label) => (
                  <div
                    key={label}
                    className="flex h-10 items-center px-1.5 font-medium text-muted-foreground uppercase"
                  >
                    <span>{label}</span>
                  </div>
                ))}
              </div>

              {captureHistoryPageFixture.captures.map((capture) => (
                <div
                  key={capture.publicId}
                  className={`${tableGridClassName} min-h-10 border-b`}
                >
                  <div className="flex min-w-0 items-center px-1.5 py-1.5">
                    <p className="w-fit max-w-80 truncate font-medium text-foreground">
                      {capture.description || t("untitled")}
                    </p>
                  </div>
                  <div className="flex min-w-0 items-center px-1.5 py-1.5">
                    <p className="w-fit max-w-56 truncate font-mono text-[0.6875rem] text-muted-foreground">
                      {capture.publicId}
                    </p>
                  </div>
                  <div className="flex min-w-0 items-center px-1.5 py-1.5">
                    <div className="max-w-48 min-w-0">
                      <p className="w-fit max-w-full truncate font-medium text-foreground">
                        {capture.user.name}
                      </p>
                      <p className="w-fit max-w-full truncate text-[0.625rem] text-muted-foreground">
                        {capture.user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex min-w-0 items-center px-1.5 py-1.5 text-muted-foreground">
                    <span>{formatCaptureDate(capture.capturedAt, locale)}</span>
                  </div>
                  <div className="flex min-w-0 items-center px-1.5 py-1.5">
                    <Badge variant="outline">
                      {t("event_count", { count: capture.eventCount })}
                    </Badge>
                  </div>
                  <div className="flex min-w-0 items-center px-1.5 py-1.5">
                    <CoreEye aria-hidden="true" className="size-3" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <footer className="flex items-center justify-end gap-3 pt-4">
            <span className="text-xs text-muted-foreground">
              {tTable("page", {
                page: captureHistoryPageFixture.pagination.page,
                totalPages: captureHistoryPageFixture.pagination.totalPages,
              })}
            </span>
            <Button variant="outline" size="sm" disabled>
              <span className="flex items-center -space-x-2" aria-hidden="true">
                <CoreAngleLeft />
                <CoreAngleLeft />
              </span>
            </Button>
            <Button variant="outline" size="sm" disabled>
              <CoreAngleLeft aria-hidden="true" />
            </Button>
            <Button variant="outline" size="sm">
              <CoreAngleRight aria-hidden="true" />
            </Button>
            <Button variant="outline" size="sm">
              <span className="flex items-center -space-x-2" aria-hidden="true">
                <CoreAngleRight />
                <CoreAngleRight />
              </span>
            </Button>
          </footer>
        </div>
      </section>
    </main>
  );
};

export { CaptureHistoryPageFixture };
