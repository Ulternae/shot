"use client";

import { CoreArrowsRotate, CoreCircleInfo, CoreMap } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CaptureHistorySheet } from "@/features/capture/history/components/capture-history-sheet";
import { getMapData } from "@/features/map/actions/get-map-data.server";
import { CaptureMap } from "@/features/map/components/capture-map";
import { MapStatistics } from "@/features/map/components/map-statistics";
import { MapToolbar } from "@/features/map/components/map-toolbar";
import { getMapDateBounds } from "@/features/map/lib/map-filters";
import type { MapData, MapPoint, MapRecentCapture, MapUserOption } from "@/features/map/types/map.types";
import { Link } from "@/i18n/navigation";
import { useAppStore } from "@/store/app/app.provider";
import { DEFAULT_MAP_FILTERS } from "@/store/app/map/map.initial";

interface MapPanelProps {
  canFilterUsers: boolean;
  organizationId: string;
  users: MapUserOption[];
}

type MapDataState = {
  data: MapData | null;
  status: "error" | "loading" | "success";
};

const MapPanel = ({ canFilterUsers, organizationId, users }: MapPanelProps) => {
  const t = useTranslations("map");
  const filters = useAppStore((state) => state.mapFiltersByOrganization[organizationId] ?? DEFAULT_MAP_FILTERS);
  const resetMapFilters = useAppStore((state) => state.resetMapFilters);
  const setMapFilters = useAppStore((state) => state.setMapFilters);
  const [dataState, setDataState] = useState<MapDataState>({
    data: null,
    status: "loading",
  });
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);
  const [detailPublicId, setDetailPublicId] = useState<null | string>(null);
  const [mapUnavailable, setMapUnavailable] = useState(false);
  const [retryVersion, setRetryVersion] = useState(0);
  const requestSequence = useRef(0);
  const bounds = useMemo(() => getMapDateBounds(filters), [filters]);
  const userIdsKey = filters.userIds.join(",");

  useEffect(() => {
    if (!canFilterUsers || filters.userIds.length === 0) return;
    const allowedIds = new Set(users.map(({ id }) => id));
    const validIds = filters.userIds.filter((id) => allowedIds.has(id));
    if (validIds.length === filters.userIds.length) return;
    setMapFilters({ filters: { userIds: validIds }, organizationId });
  }, [canFilterUsers, filters.userIds, organizationId, setMapFilters, users]);

  useEffect(() => {
    const sequence = requestSequence.current + 1;
    requestSequence.current = sequence;
    queueMicrotask(() => {
      if (requestSequence.current === sequence) {
        setDataState((current) => ({ ...current, status: "loading" }));
      }
    });

    void getMapData({
      from: bounds.from,
      to: bounds.to,
      userIds: userIdsKey ? userIdsKey.split(",") : [],
    })
      .then((result) => {
        if (requestSequence.current !== sequence) return;
        if (result.error) {
          setDataState((current) => ({ ...current, status: "error" }));
          return;
        }
        setDataState({ data: result.data, status: "success" });
      })
      .catch(() => {
        if (requestSequence.current === sequence) {
          setDataState((current) => ({ ...current, status: "error" }));
        }
      });

    return () => {
      requestSequence.current += 1;
    };
  }, [bounds.from, bounds.to, retryVersion, userIdsKey]);

  const handleSelectPoint = useCallback((point: MapPoint | null) => {
    setSelectedPoint(point);
  }, []);
  const handleOpenDetail = useCallback((publicId: string) => {
    setSelectedPoint(null);
    setDetailPublicId(publicId);
  }, []);
  const handleMapUnavailable = useCallback(() => {
    setMapUnavailable(true);
  }, []);
  const handleSelectRecent = useCallback(
    (capture: MapRecentCapture) => {
      if (filters.visualization !== "points") {
        setMapFilters({
          filters: { visualization: "points" },
          organizationId,
        });
      }
      setSelectedPoint(capture);
    },
    [filters.visualization, organizationId, setMapFilters],
  );

  const points = dataState.data?.points ?? [];
  const visibleSelectedPoint =
    selectedPoint && points.some(({ publicId }) => publicId === selectedPoint.publicId) ? selectedPoint : null;
  const initialLoading = dataState.status === "loading" && !dataState.data;
  const empty = dataState.status === "success" && points.length === 0;

  return (
    <main className="relative h-[calc(100dvh-6.5rem)] min-h-[36rem] w-full overflow-hidden rounded-xl border bg-muted/35">
      <h1 className="sr-only">{t("title")}</h1>

      {!mapUnavailable ? (
        <CaptureMap
          organizationId={organizationId}
          points={points}
          selectedPoint={visibleSelectedPoint}
          visualization={filters.visualization}
          onMapUnavailable={handleMapUnavailable}
          onOpenDetail={handleOpenDetail}
          onSelectPoint={handleSelectPoint}
        />
      ) : null}

      <MapToolbar canFilterUsers={canFilterUsers} disabled={false} organizationId={organizationId} users={users} />

      {dataState.data?.truncated ? (
        <div className="absolute top-16 left-1/2 z-20 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-md bg-warning px-3 py-2 text-[0.6875rem] font-medium text-warning-foreground shadow-sm">
          <CoreCircleInfo className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{t("states.truncated")}</span>
        </div>
      ) : null}

      {dataState.status === "loading" && dataState.data ? (
        <div
          className="absolute top-16 left-1/2 z-20 -translate-x-1/2 rounded-full bg-popover px-3 py-1.5 text-[0.6875rem] text-popover-foreground ring-1 ring-foreground/10 shadow-sm"
          role="status"
        >
          {t("states.updating")}
        </div>
      ) : null}

      {initialLoading ? (
        <div
          className="absolute inset-0 z-10 grid place-items-center bg-background/35 backdrop-blur-[1px]"
          role="status"
        >
          <div className="flex items-center gap-2 rounded-lg bg-popover px-4 py-3 text-xs text-popover-foreground ring-1 ring-foreground/10 shadow-sm">
            <CoreArrowsRotate className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            {t("states.loading")}
          </div>
        </div>
      ) : null}

      {dataState.status === "error" || mapUnavailable ? (
        <div className="absolute inset-0 z-10 grid place-items-center bg-background/80 p-6 backdrop-blur-sm">
          <div className="grid max-w-md justify-items-center gap-3 text-center">
            <span className="grid size-10 place-items-center rounded-md bg-destructive/10 text-destructive">
              <CoreMap className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">{t("states.error_title")}</h2>
              <p className="mt-1 text-xs leading-tight text-muted-foreground">
                {mapUnavailable ? t("states.map_unavailable") : t("states.error_description")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!mapUnavailable ? (
                <Button type="button" onClick={() => setRetryVersion((value) => value + 1)}>
                  <CoreArrowsRotate aria-hidden="true" />
                  {t("states.retry")}
                </Button>
              ) : null}
              <Button asChild variant="outline">
                <Link href="/capture/history">{t("statistics.go_to_history")}</Link>
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {empty ? (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-6">
          <div className="pointer-events-auto grid max-w-sm justify-items-center gap-3 rounded-lg bg-popover px-6 py-5 text-center text-popover-foreground ring-1 ring-foreground/10 shadow-sm">
            <CoreMap className="size-5 text-muted-foreground" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold">{t("states.empty_title")}</h2>
              <p className="mt-1 text-xs leading-tight text-muted-foreground">{t("states.empty_description")}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => resetMapFilters({ organizationId })}>
              {t("filters.reset")}
            </Button>
          </div>
        </div>
      ) : null}

      <MapStatistics
        data={dataState.data}
        loading={dataState.status === "loading"}
        onSelectCapture={handleSelectRecent}
      />

      <CaptureHistorySheet publicId={detailPublicId} onClose={() => setDetailPublicId(null)} />
    </main>
  );
};

export { MapPanel };
