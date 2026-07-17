interface DashboardRecentCapture {
  capturedAt: Date;
  description: null | string;
  eventCount: number;
  publicId: string;
  user: {
    email: string;
    name: string;
  };
}

interface DashboardData {
  metrics: {
    activeUsers: number;
    captures: number;
    capturesWithEvents: number;
    totalCaptures: number;
  };
  organizationName: string;
  recentCaptures: DashboardRecentCapture[];
}

type DashboardContext =
  | {
      data: DashboardData;
      reason: null;
    }
  | {
      data: null;
      reason: "FORBIDDEN" | "ORGANIZATION_REQUIRED" | "UNAUTHENTICATED";
    };

export type { DashboardContext, DashboardData, DashboardRecentCapture };
