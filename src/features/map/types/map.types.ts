interface MapUserOption {
  email: string;
  id: string;
  name: string;
}

interface MapPoint {
  capturedAt: string;
  description: null | string;
  eventCount: number;
  formattedLocation: null | string;
  gpsAccuracyM: null | number;
  latitude: number;
  longitude: number;
  publicId: string;
  user: MapUserOption;
}

interface MapRecentCapture extends MapPoint {
  imageUrl: null | string;
}

interface MapMetrics {
  activeUsers: number;
  captures: number;
  capturesWithEvents: number;
}

interface MapData {
  metrics: MapMetrics;
  points: MapPoint[];
  recentCaptures: MapRecentCapture[];
  truncated: boolean;
}

interface MapDataInput {
  from: string;
  to: string;
  userIds: string[];
}

type MapDataError = "INVALID_FILTERS" | "UNAUTHORIZED";

type MapDataActionResult =
  | { data: MapData; error: null }
  | { data: null; error: MapDataError };

export type {
  MapData,
  MapDataActionResult,
  MapDataError,
  MapDataInput,
  MapMetrics,
  MapPoint,
  MapRecentCapture,
  MapUserOption,
};
