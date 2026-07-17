import {
  endOfDay,
  format,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns";
import type { MapFilters } from "@/store/app/map/map.types";

const DATE_STORAGE_FORMAT = "yyyy-MM-dd";

const serializeMapDate = (date: Date) => format(date, DATE_STORAGE_FORMAT);

const getMapDateBounds = (filters: MapFilters, now = new Date()) => {
  if (filters.period === "custom" && filters.dateRange?.from) {
    const from = startOfDay(parseISO(filters.dateRange.from));
    const to = endOfDay(
      parseISO(filters.dateRange.to ?? filters.dateRange.from),
    );

    return { from: from.toISOString(), to: to.toISOString() };
  }

  const days = filters.period === "30d" ? 29 : filters.period === "7d" ? 6 : 0;

  return {
    from: startOfDay(subDays(now, days)).toISOString(),
    to: endOfDay(now).toISOString(),
  };
};

export { getMapDateBounds, serializeMapDate };
