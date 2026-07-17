import "server-only";

import type { Prisma } from "@prisma/client";
import { getCaptureHistoryAccess } from "@/features/capture/history/queries/get-capture-history-access";
import type { DashboardContext } from "@/features/dashboard/types/dashboard.types";
import { prisma } from "@/lib/db/prisma";

const RECENT_CAPTURE_LIMIT = 5;
const ACTIVITY_WINDOW_MS = 24 * 60 * 60 * 1000;

const getDashboardData = async (): Promise<DashboardContext> => {
  const access = await getCaptureHistoryAccess();

  if (!access.canReadCaptures) {
    return { data: null, reason: access.reason };
  }

  const ownerWhere: Prisma.PhotoCaptureWhereInput = access.canReadAllCaptures
    ? {}
    : { userId: access.userId };
  const commonWhere: Prisma.PhotoCaptureWhereInput = {
    organizationId: access.organizationId,
    syncStatus: "synced",
    ...ownerWhere,
  };
  const activityWhere: Prisma.PhotoCaptureWhereInput = {
    ...commonWhere,
    capturedAt: {
      gte: new Date(Date.now() - ACTIVITY_WINDOW_MS),
    },
  };

  const [
    organization,
    captures,
    totalCaptures,
    activeUsers,
    capturesWithEvents,
    recentCaptures,
  ] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: access.organizationId },
      select: { name: true },
    }),
    prisma.photoCapture.count({ where: activityWhere }),
    prisma.photoCapture.count({ where: commonWhere }),
    prisma.photoCapture.groupBy({ by: ["userId"], where: activityWhere }),
    prisma.photoCapture.count({
      where: {
        ...activityWhere,
        tagAssignments: { some: { removedAt: null } },
      },
    }),
    prisma.photoCapture.findMany({
      where: commonWhere,
      orderBy: { capturedAt: "desc" },
      take: RECENT_CAPTURE_LIMIT,
      select: {
        _count: {
          select: {
            tagAssignments: { where: { removedAt: null } },
          },
        },
        capturedAt: true,
        description: true,
        publicId: true,
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    }),
  ]);

  return {
    data: {
      metrics: {
        activeUsers: activeUsers.length,
        captures,
        capturesWithEvents,
        totalCaptures,
      },
      organizationName: organization?.name ?? "",
      recentCaptures: recentCaptures.map(({ _count, ...capture }) => ({
        ...capture,
        eventCount: _count.tagAssignments,
      })),
    },
    reason: null,
  };
};

export { getDashboardData };
