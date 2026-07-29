"use client";

import { CoreAlarmClock, CoreCamera, CoreLocationArrow, CoreLocationDot } from "@zcorvus/core-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getCaptureHistoryImage } from "@/features/capture/history/actions/get-capture-history-image.server";
import type { MapPoint } from "@/features/map/types/map.types";

const MapLocationPopup = ({ onOpenDetail, point }: { onOpenDetail: (publicId: string) => void; point: MapPoint }) => {
  const locale = useLocale();
  const t = useTranslations("map.popup");
  const [imageUrl, setImageUrl] = useState<null | string>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const capturedAt = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(point.capturedAt));
  const coordinates = `${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`;
  useEffect(() => {
    let active = true;

    void getCaptureHistoryImage({ publicId: point.publicId })
      .then((result) => {
        if (active && !result.error) setImageUrl(result.data.imageUrl);
      })
      .finally(() => {
        if (active) setImageLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [point.publicId]);

  return (
    <article className="grid min-h-32 w-[min(22rem,calc(100vw-2rem))] grid-cols-[6rem_minmax(0,1fr)] gap-3 overflow-hidden rounded-lg bg-popover p-2.5 text-popover-foreground">
      <section className="flex min-w-0 flex-col">
        <div
          className="relative grid h-full min-h-28 w-24 shrink-0 place-items-center overflow-hidden rounded-md bg-muted bg-cover bg-center text-muted-foreground"
          style={imageUrl ? { backgroundImage: `url(${JSON.stringify(imageUrl)})` } : undefined}
          role={imageUrl ? "img" : undefined}
          aria-label={imageUrl ? t("preview_alt", { publicId: point.publicId }) : undefined}
        >
          {!imageLoaded ? (
            <span className="size-5 animate-pulse rounded-full bg-input" />
          ) : imageUrl ? null : (
            <CoreCamera className="size-4" aria-hidden="true" />
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <span
                className="absolute right-0 bottom-0 flex h-6 w-fit items-center justify-end bg-background/80 px-2 text-foreground backdrop-blur-md rounded-tr-none rounded-tl-sm rounded-br-xs"
                aria-label={capturedAt}
              >
                <CoreAlarmClock className="size-3" aria-hidden="true" />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>{capturedAt}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </section>

      <section className="flex min-w-0 flex-col justify-between gap-3 py-0.5">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">{point.user.name}</p>
          <p className="mt-0.5 line-clamp-3 text-[0.625rem] leading-3.5 text-muted-foreground">
            {point.description || t("untitled")}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 border-t border-border pt-2 text-[0.625rem] leading-3.5 text-muted-foreground">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex min-w-0 basis-full items-center gap-1">
                <CoreLocationDot
                  className="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0 truncate">
                  {point.formattedLocation ?? coordinates}
                </span>
              </span>
            </TooltipTrigger>
            <TooltipContent className="max-w-80">
              <p>{point.formattedLocation ?? coordinates}</p>
            </TooltipContent>
          </Tooltip>
          {point.gpsAccuracyM != null ? (
            <span className="flex items-center gap-1">
              <CoreLocationArrow className="size-3.5 shrink-0" aria-hidden="true" />
              {t("accuracy", { value: Math.round(point.gpsAccuracyM) })}
            </span>
          ) : null}
          <Badge variant="secondary">{t("events", { count: point.eventCount })}</Badge>
          <Button
            type="button"
            size="sm"
            variant="link"
            className="h-auto shrink-0 p-0 text-[0.625rem] underline underline-offset-4"
            onClick={() => onOpenDetail(point.publicId)}
          >
            {t("view_detail")}
          </Button>
        </div>
      </section>
    </article>
  );
};

export { MapLocationPopup };
