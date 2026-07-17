"use client";

import { CoreAngleDown, CoreCalendar, CoreFire, CoreLocationDot, CoreUsers } from "@zcorvus/core-react";
import { enUS, es } from "date-fns/locale";
import { format, parseISO } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { MapUserOption } from "@/features/map/types/map.types";
import { serializeMapDate } from "@/features/map/lib/map-filters";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app/app.provider";
import { DEFAULT_MAP_FILTERS } from "@/store/app/map/map.initial";
import type { MapPeriod } from "@/store/app/map/map.types";

interface MapToolbarProps {
  canFilterUsers: boolean;
  disabled: boolean;
  organizationId: string;
  users: MapUserOption[];
}

const PERIODS: Array<{ key: "today" | "last_7_days" | "last_30_days"; value: MapPeriod }> = [
  { key: "today", value: "today" },
  { key: "last_7_days", value: "7d" },
  { key: "last_30_days", value: "30d" },
];

const MapToolbar = ({ canFilterUsers, disabled, organizationId, users }: MapToolbarProps) => {
  const locale = useLocale();
  const t = useTranslations("map.filters");
  const ta = useTranslations("map.accessibility");
  const isMobile = useIsMobile();
  const [rangeOpen, setRangeOpen] = useState(false);
  const filters = useAppStore((state) => state.mapFiltersByOrganization[organizationId] ?? DEFAULT_MAP_FILTERS);
  const setMapFilters = useAppStore((state) => state.setMapFilters);
  const dateLocale = locale === "es" ? es : enUS;
  const selectedRange: DateRange | undefined = filters.dateRange
    ? {
        from: parseISO(filters.dateRange.from),
        to: filters.dateRange.to ? parseISO(filters.dateRange.to) : undefined,
      }
    : undefined;
  const rangeLabel =
    filters.period === "custom" && selectedRange?.from
      ? selectedRange.to
        ? `${format(selectedRange.from, "d MMM", { locale: dateLocale })} – ${format(selectedRange.to, "d MMM", { locale: dateLocale })}`
        : format(selectedRange.from, "d MMM", { locale: dateLocale })
      : t("custom_range");
  const userLabel =
    filters.userIds.length === 0
      ? t("users")
      : filters.userIds.length === 1
        ? (users.find(({ id }) => id === filters.userIds[0])?.name ?? t("users"))
        : t("selected_users", { count: filters.userIds.length });

  const updatePeriod = (period: MapPeriod) => {
    setMapFilters({ filters: { period }, organizationId });
  };

  const updateRange = (range: DateRange | undefined) => {
    if (!range?.from) return;

    setMapFilters({
      filters: {
        dateRange: {
          from: serializeMapDate(range.from),
          to: range.to ? serializeMapDate(range.to) : null,
        },
        period: "custom",
      },
      organizationId,
    });

    if (range.to) setRangeOpen(false);
  };

  const toggleUser = (userId: string) => {
    const selected = filters.userIds.includes(userId);
    setMapFilters({
      filters: {
        userIds: selected ? filters.userIds.filter((id) => id !== userId) : [...filters.userIds, userId],
      },
      organizationId,
    });
  };

  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-popover p-1 text-popover-foreground ring-1 ring-foreground/10 shadow-sm sm:max-w-[calc(100%-7.5rem)] md:max-w-none">
        {PERIODS.map(({ key, value }) => (
          <Button
            key={value}
            type="button"
            size="lg"
            variant={filters.period === value ? "default" : "ghost"}
            disabled={disabled}
            className={cn(filters.period !== value && "text-muted-foreground")}
            onClick={() => updatePeriod(value)}
          >
            {t(key)}
          </Button>
        ))}

        <Popover open={rangeOpen} onOpenChange={setRangeOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="lg"
              variant={filters.period === "custom" ? "default" : "ghost"}
              disabled={disabled}
              aria-label={t("custom_range_label")}
              className={cn(filters.period !== "custom" && "text-muted-foreground")}
            >
              <span className="max-w-28 truncate">{rangeLabel}</span>
              <CoreAngleDown className="size-2.5" aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="range"
              defaultMonth={selectedRange?.from}
              selected={selectedRange}
              onSelect={updateRange}
              numberOfMonths={isMobile ? 1 : 2}
              locale={dateLocale}
              disabled={{ after: new Date() }}
            />
          </PopoverContent>
        </Popover>

        {canFilterUsers ? (
          <>
            <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size="lg"
                  variant={filters.userIds.length > 0 ? "default" : "ghost"}
                  disabled={disabled}
                  aria-label={ta("select_users")}
                  className={cn(filters.userIds.length === 0 && "text-muted-foreground")}
                >
                  {/* <CoreUsers className="size-3.5" aria-hidden="true" /> */}
                  <span className="max-w-28 truncate">{userLabel}</span>
                  <CoreAngleDown className="size-2.5" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-64">
                <DropdownMenuLabel>{t("users")}</DropdownMenuLabel>
                <DropdownMenuItem
                  onSelect={() =>
                    setMapFilters({
                      filters: { userIds: [] },
                      organizationId,
                    })
                  }
                >
                  <CoreUsers aria-hidden="true" />
                  {t("all_users")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {users.map((user) => (
                  <DropdownMenuCheckboxItem
                    key={user.id}
                    checked={filters.userIds.includes(user.id)}
                    onCheckedChange={() => toggleUser(user.id)}
                    onSelect={(event) => event.preventDefault()}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{user.name}</span>
                      <span className="block truncate text-[0.625rem] text-muted-foreground">{user.email}</span>
                    </span>
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : null}
      </div>

      <ToggleGroup
        type="single"
        value={filters.visualization}
        variant="default"
        size="lg"
        spacing={1}
        disabled={disabled}
        onValueChange={(visualization) => {
          if (visualization === "points" || visualization === "heat") {
            setMapFilters({ filters: { visualization }, organizationId });
          }
        }}
        className="pointer-events-auto self-end rounded-lg bg-popover p-1 ring-1 ring-foreground/10 shadow-sm sm:self-auto"
      >
        <ToggleGroupItem
          value="points"
          className="text-muted-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/80 data-[state=on]:hover:text-primary-foreground dark:data-[state=on]:bg-primary dark:data-[state=on]:text-primary-foreground dark:data-[state=on]:hover:bg-primary/80 dark:data-[state=on]:hover:text-primary-foreground"
          aria-label={t("points")}
        >
          <CoreLocationDot className="md:hidden" aria-hidden="true" />
          <span className="hidden md:inline">{t("points")}</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="heat"
          className="text-muted-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/80 data-[state=on]:hover:text-primary-foreground dark:data-[state=on]:bg-primary dark:data-[state=on]:text-primary-foreground dark:data-[state=on]:hover:bg-primary/80 dark:data-[state=on]:hover:text-primary-foreground"
          aria-label={t("heat")}
        >
          <CoreFire className="md:hidden" aria-hidden="true" />
          <span className="hidden md:inline">{t("heat")}</span>
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
};

export { MapToolbar };
